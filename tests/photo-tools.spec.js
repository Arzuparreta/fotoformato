import { readFile } from 'node:fs/promises';
import { test, expect } from '@playwright/test';

const input = (page) => page.locator('#file');
const prepare = (page) => page.getByRole('button', { name: 'Prepare photo', exact: true });
const download = (page) => page.getByRole('link', { name: 'Download photo', exact: true });
const format = (page) => page.getByLabel('Save as', { exact: true });

async function expand(page, id) {
  const section = page.locator('#' + id);
  if (await section.getAttribute('open') === null) await section.locator('summary').click();
}

async function selectFormat(page, id) {
  await expand(page, 'format-action');
  await format(page).selectOption(id);
}

async function selectPreset(page, name) {
  await expand(page, 'profile-action');
  await page.getByRole('radio', { name, exact: true }).check();
}

async function downloadFile(page) {
  const [file] = await Promise.all([page.waitForEvent('download'), download(page).click()]);
  return { bytes: await readFile(await file.path()), filename: file.suggestedFilename() };
}

async function pixels(page, { bytes }, mime) {
  return page.evaluate(async ({ data, mime }) => {
    const image = new Image();
    image.src = `data:${mime};base64,${data}`;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 1;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(image, 0, 0);
    return {
      width: image.naturalWidth, height: image.naturalHeight,
      firstPixel: Array.from(ctx.getImageData(0, 0, 1, 1).data),
    };
  }, { data: bytes.toString('base64'), mime });
}

async function transparentPng(page, width = 60) {
  const png = await page.evaluate((width) => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = 60;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#224488';
    ctx.fillRect(10, 10, width - 20, 40);
    return canvas.toDataURL('image/png').split(',')[1];
  }, width);
  return Buffer.from(png, 'base64');
}

async function openExample(page) {
  await page.getByRole('button', { name: 'Try with an example' }).click();
  await expect(page.getByText('Example photo', { exact: true })).toBeVisible();
  await expect(prepare(page)).toBeEnabled();
}

test('opens the example HEIC and downloads a real JPG in the same workspace', async ({ page }) => {
  const initialCodecs = [];
  page.on('request', (request) => {
    if (/wasm$|heif-|portrait/.test(request.url())) initialCodecs.push(request.url());
  });
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Choose a photo', exact: true })).toBeVisible();
  await expect(prepare(page)).toHaveCount(0);
  expect(initialCodecs).toEqual([]);

  await openExample(page);
  await expect(page.getByRole('button', { name: 'Use my photo' })).toBeVisible();
  await prepare(page).click();
  const jpg = await downloadFile(page);
  expect(jpg.filename).toBe('sample-portrait.jpg');
  expect([...jpg.bytes.subarray(0, 3)]).toEqual([255, 216, 255]);
  expect(await pixels(page, jpg, 'image/jpeg')).toMatchObject({ width: 1536, height: 1024 });
});

test('combines crop, dimensions, format and a byte limit in one export', async ({ page }) => {
  await page.goto('/');
  await input(page).setInputFiles('public/sample-portrait.jpg');
  await selectFormat(page, 'jpeg');
  await expand(page, 'more-action');
  await page.getByLabel('Crop shape').selectOption('square');
  await page.getByLabel('Longest edge').fill('900');
  await expand(page, 'size-action');
  await page.getByLabel('File size limit').fill('1');
  await prepare(page).click();

  const jpg = await downloadFile(page);
  expect(jpg.bytes.length).toBeLessThanOrEqual(1000);
  const output = await pixels(page, jpg, 'image/jpeg');
  expect(output.width).toBeLessThan(900);
  expect(output.width).toBe(output.height);
});

test('makes a photo smaller without requiring a number', async ({ page }) => {
  await page.goto('/');
  await input(page).setInputFiles('public/sample-portrait.jpg');
  await expand(page, 'size-action');
  const half = page.getByRole('button', { name: 'About half the size' });
  await half.click();
  await expect(half).toHaveAttribute('aria-pressed', 'true');
  await prepare(page).click();

  const photo = await readFile('public/sample-portrait.jpg');
  const result = await downloadFile(page);
  expect(result.bytes.length).toBeLessThanOrEqual(photo.length / 2);
});

test('adjusts a social crop on mobile and goes back to the same custom settings', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await input(page).setInputFiles('public/sample-portrait.jpg');
  await expand(page, 'size-action');
  await page.getByLabel('File size limit').fill('77');
  await selectFormat(page, 'webp');
  await selectPreset(page, 'GitHub');
  await expect(page.getByRole('img', { name: 'Crop preview' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Requirements' })).toHaveAttribute('href', /github.com/);
  await prepare(page).click();
  const before = await downloadFile(page);
  expect(before.filename).toBe('sample-portrait-github.jpg');
  expect(await pixels(page, before, 'image/jpeg')).toMatchObject({ width: 500, height: 500 });
  expect(before.bytes.length).toBeLessThan(1_000_000);

  await page.getByText('Adjust crop', { exact: true }).click();
  await page.getByLabel('Horizontal').fill('1');
  await expect(download(page)).toHaveCount(0);
  await prepare(page).click();
  const after = await downloadFile(page);
  expect(after.bytes.equals(before.bytes)).toBe(false);

  await selectPreset(page, 'Anywhere');
  await expect(format(page)).toHaveValue('webp');
  await expect(page.getByLabel('File size limit')).toHaveValue('77');
  await expand(page, 'more-action');
  await expect(page.getByLabel('Crop shape')).toHaveValue('original');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});

test('uses transparent formats automatically and honors a preset minimum edge', async ({ page }) => {
  await page.goto('/');
  const buffer = await transparentPng(page);
  await input(page).setInputFiles({ name: 'transparent.png', mimeType: 'image/png', buffer });
  await expect(page.locator('#format-summary')).toHaveText('PNG');
  await expand(page, 'size-action');
  await page.getByLabel('File size limit').fill('1');
  await expect(page.locator('#format-summary')).toHaveText('WebP');
  await prepare(page).click();
  const small = await downloadFile(page);
  expect(small.filename).toBe('transparent.webp');
  expect(small.bytes.length).toBeLessThanOrEqual(1_000);
  expect((await pixels(page, small, 'image/webp')).firstPixel[3]).toBe(0);
  await selectPreset(page, 'LinkedIn');
  await prepare(page).click();

  const output = await downloadFile(page);
  const cropped = await pixels(page, output, 'image/png');
  expect(output.filename).toBe('transparent-linkedin.png');
  expect([cropped.width, cropped.height, cropped.firstPixel[3]]).toEqual([400, 400, 0]);

  await selectFormat(page, 'jpeg');
  await prepare(page).click();
  const flattened = await downloadFile(page);
  expect((await pixels(page, flattened, 'image/jpeg')).firstPixel).toEqual([255, 255, 255, 255]);
});

test('round-trips AVIF, GIF, BMP and TIFF through the same format controls', async ({ page }) => {
  await page.goto('/');
  const buffer = await transparentPng(page, 67);
  const original = { name: 'original.data', mimeType: 'application/octet-stream', buffer };
  const expected = [
    ['avif', 'ftyp', 4],
    ['gif', 'GIF8', 0],
    ['bmp', 'BM', 0],
    ['tiff', 'MM', 0],
  ];
  for (const [id, magic, offset] of expected) {
    await input(page).setInputFiles(original);
    await expect(page.getByText('original.data', { exact: true })).toBeVisible();
    await selectFormat(page, id);
    await prepare(page).click();
    const converted = await downloadFile(page);
    expect(converted.filename).toBe('original.' + id);
    expect(converted.bytes.toString('ascii', offset, offset + magic.length)).toBe(magic);

    await input(page).setInputFiles({ ...original, name: 'round-trip.bin', buffer: converted.bytes });
    await expect(page.getByText('round-trip.bin', { exact: true })).toBeVisible();
    await selectFormat(page, 'png');
    await prepare(page).click();
    const output = await pixels(page, await downloadFile(page), 'image/png');
    expect(output).toMatchObject({ width: 67, height: 60 });
    expect(output.firstPixel[3]).toBe(id === 'bmp' ? 255 : 0);
  }
});

test('uses the canvas and codec fallbacks when workers and native WebP encoding are unavailable', async ({ page }) => {
  await page.addInitScript(() => {
    window.Worker = undefined;
    window.OffscreenCanvas = undefined;
    const toBlob = HTMLCanvasElement.prototype.toBlob;
    HTMLCanvasElement.prototype.toBlob = function (callback, type, quality) {
      toBlob.call(this, callback, type === 'image/webp' ? 'image/png' : type, quality);
    };
  });
  await page.goto('/');
  await openExample(page);
  await selectFormat(page, 'webp');
  await expand(page, 'more-action');
  await page.getByLabel('Longest edge').fill('200');
  await prepare(page).click();
  const webp = await downloadFile(page);
  expect(webp.bytes.toString('ascii', 8, 12)).toBe('WEBP');
  expect(await pixels(page, webp, 'image/webp')).toMatchObject({ width: 200, height: 133 });
});

test('the example can be replaced using the prominent file picker', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto('/');
  await openExample(page);
  await expect(page.getByRole('radio', { name: 'GitHub' })).toHaveCount(0);
  const chooseOwn = page.getByRole('button', { name: 'Use my photo', exact: true });
  await expect(chooseOwn).toBeInViewport();

  const [picker] = await Promise.all([page.waitForEvent('filechooser'), chooseOwn.click()]);
  await picker.setFiles('public/sample-portrait.jpg');
  await expect(page.getByRole('button', { name: 'Change photo', exact: true })).toBeVisible();
  await expect(page.getByText('sample-portrait.jpg', { exact: true })).toBeVisible();
});

test('invalid input clears the prepared download and a later file recovers', async ({ page }) => {
  await page.goto('/');
  await input(page).setInputFiles('public/sample-portrait.jpg');
  await prepare(page).click();
  await expect(download(page)).toBeVisible();
  await input(page).setInputFiles({
    name: 'invalid.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('not an image'),
  });
  await expect(page.getByText('Choose a JPG, PNG, WebP, AVIF, GIF, BMP, TIFF or HEIC / HEIF image.')).toBeVisible();
  await expect(download(page)).toHaveCount(0);
  await expect(prepare(page)).toHaveCount(0);

  await input(page).setInputFiles('public/sample-portrait.jpg');
  await expect(prepare(page)).toBeEnabled();
});

test('the legacy compression URL opens the same workspace with a size limit', async ({ page }) => {
  await page.goto('/compress-image/');
  await expect(page).toHaveURL(/\/\?size=200$/);
  await expect(page.getByRole('heading', { name: 'Prepare a photo' })).toBeVisible();
  await input(page).setInputFiles('public/sample-portrait.jpg');
  await expect(page.getByLabel('File size limit')).toHaveValue('200');
  await expect(page.locator('#size-summary')).toHaveText('200 KB');
});
