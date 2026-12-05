import { readFile } from 'node:fs/promises';
import { test, expect } from '@playwright/test';

async function downloadImage(page, link) {
  const started = page.waitForEvent('download');
  await link.click();
  const download = await started;
  const bytes = await readFile(await download.path());

  const image = await page.evaluate(async (data) => {
    const blob = await (await fetch(`data:application/octet-stream;base64,${data}`)).blob();
    const bitmap = await createImageBitmap(blob);
    const canvas = new OffscreenCanvas(1, 1);
    const ctx = canvas.getContext('2d');
    ctx.drawImage(bitmap, 0, 0);
    const firstPixel = Array.from(ctx.getImageData(0, 0, 1, 1).data);
    const { width, height } = bitmap;
    bitmap.close();
    return { width, height, firstPixel };
  }, bytes.toString('base64'));

  return { ...image, bytes, filename: download.suggestedFilename() };
}

test('converts a HEIC to a downloadable JPG before choosing a destination', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Try an example' }).click();

  const image = await downloadImage(page, page.getByRole('link', { name: 'Download JPG' }));
  expect(image.filename).toBe('sample-portrait.jpg');
  expect([...image.bytes.subarray(0, 3)]).toEqual([255, 216, 255]);
  expect([image.width, image.height]).toEqual([1536, 1024]);
  await expect(page.getByText('HEIC · 1536 × 1024 px', { exact: false })).toBeVisible();
});

test('enforces a custom size limit and reduces dimensions for a tight limit', async ({ page }) => {
  await page.goto('/compress-image/');
  await page.getByLabel('Maximum file size').fill('5');
  await page.getByRole('button', { name: 'Try an example' }).click();

  const link = page.getByRole('link', { name: 'Download JPG' });
  const image = await downloadImage(page, link);
  expect(image.filename).toBe('sample-portrait-compressed.jpg');
  expect(image.bytes.length).toBeLessThanOrEqual(5000);
  expect(image.width).toBeLessThan(1536);
  expect(image.width / image.height).toBeCloseTo(1.5, 1);

  await page.getByLabel('Maximum file size').fill('1');
  await page.getByRole('button', { name: 'Compress', exact: true }).click();
  expect((await downloadImage(page, link)).bytes.length).toBeLessThanOrEqual(1000);
});

test('previews an adjustable GitHub crop alongside the regular download on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Try an example' }).click();
  await expect(page.getByRole('link', { name: 'Download JPG' })).toBeVisible();
  await page.getByText('Prepare for GitHub', { exact: true }).click();

  const crop = page.getByRole('img', { name: 'Preview of the GitHub profile crop' });
  const download = page.getByRole('link', { name: 'Download GitHub photo' });
  await expect(crop).toBeVisible();
  const before = await downloadImage(page, download);
  await page.getByLabel('Left to right').fill('1');
  const after = await downloadImage(page, download);

  expect(after.filename).toBe('sample-portrait-github.jpg');
  expect([after.width, after.height]).toEqual([500, 500]);
  expect(after.bytes.length).toBeLessThan(1_000_000);
  expect(after.bytes.equals(before.bytes)).toBe(false);
  await expect(page.getByRole('link', { name: 'Download JPG' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Open GitHub profile settings' })).toHaveAttribute('href', 'https://github.com/settings/profile');
});

test('keeps transparent pixels in compression and GitHub exports', async ({ page }) => {
  await page.goto('/compress-image/');
  const png = await page.evaluate(() => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 600;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#224488';
    ctx.fillRect(100, 100, 400, 400);
    return canvas.toDataURL('image/png').split(',')[1];
  });
  const file = Buffer.from(png, 'base64');
  await page.getByLabel('Maximum file size').fill('1');
  await page.getByLabel('Choose photo', { exact: true }).setInputFiles({
    name: 'transparent.png', mimeType: 'image/png', buffer: file,
  });

  const compressed = await downloadImage(page, page.getByRole('link', { name: /Download (WebP|PNG)/ }));
  expect(compressed.firstPixel[3]).toBe(0);
  expect(compressed.bytes.length).toBeLessThanOrEqual(1000);
  await page.getByText('Prepare for GitHub', { exact: true }).click();
  const crop = await downloadImage(page, page.getByRole('link', { name: 'Download GitHub photo' }));
  expect(crop.filename).toBe('transparent-github.png');
  expect(crop.firstPixel[3]).toBe(0);
});

test('clears stale downloads when a replacement is invalid and recovers on retry', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Try an example' }).click();
  const link = page.getByRole('link', { name: 'Download JPG' });
  await expect(link).toBeVisible();

  await page.getByLabel('Choose photo', { exact: true }).setInputFiles({
    name: 'invalid.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('not a photo'),
  });
  await expect(page.getByRole('status')).toContainText('Choose a HEIC, HEIF, JPG, PNG or WebP photo.');
  await expect(link).toHaveCount(0);

  await page.getByRole('button', { name: 'Try an example' }).click();
  await expect(link).toBeVisible();
});
