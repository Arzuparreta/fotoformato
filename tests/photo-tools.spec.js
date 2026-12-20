import { readFile } from 'node:fs/promises';
import { test, expect } from '@playwright/test';

// Keep the suite hermetic: Google AdSense is third-party and is not under test.
test.beforeEach(async ({ page }) => {
  await page.route(/googlesyndication\.com|doubleclick\.net|googleadservices\.com/, (route) => route.abort());
});

const input = (page) => page.locator('#file');
const prepare = (page, name = 'Preparar foto') => page.getByRole('button', { name, exact: true });
const download = (page) => page.getByRole('link', { name: 'Descargar foto', exact: true });

async function expand(page, id) {
  const section = page.locator('#' + id);
  if (await section.getAttribute('open') === null) await section.locator('summary').click();
}

async function selectFormat(page, id) {
  const target = page.locator(`#format-picker [data-format="${id}"]`);
  if (!(await target.isVisible())) {
    await page.locator('#format-picker [data-format-more]').click();
  }
  await target.click();
}

async function selectPreset(page, name) {
  await expand(page, 'profile-action');
  await page.getByRole('radio', { name, exact: true }).check();
}

async function downloadFile(page, link = download(page)) {
  const [file] = await Promise.all([page.waitForEvent('download'), link.click()]);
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

async function openExample(page, action) {
  await page.getByRole('button', { name: 'Probar ejemplo' }).click();
  await expect(page.getByText('Foto de ejemplo', { exact: true })).toBeVisible();
  await expect(prepare(page, action)).toBeEnabled();
}

test('opens the example HEIC and downloads a real JPG in the same workspace', async ({ page }) => {
  const initialCodecs = [];
  page.on('request', (request) => {
    if (/wasm$|heif-|portrait/.test(request.url())) initialCodecs.push(request.url());
  });
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Elegir foto', exact: true })).toBeVisible();
  await expect(prepare(page)).toHaveCount(0);
  expect(initialCodecs).toEqual([]);

  await openExample(page);
  await expect(page.getByRole('button', { name: 'Usar mi foto' })).toBeVisible();
  await expect(page.locator('#format-note')).toHaveText('');
  await prepare(page).click();
  await expect(page.locator('#export-result')).toBeVisible();
  await expect(page.locator('#result-before')).not.toBeEmpty();
  await expect(page.locator('#result-after')).not.toBeEmpty();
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
  await page.getByLabel('Recorte', { exact: true }).selectOption('square');
  await page.getByLabel('Tamaño máximo').fill('900');
  await page.getByLabel('Límite de peso').fill('1');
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
  const half = page.getByRole('button', { name: 'La mitad' });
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
  await page.getByLabel('Límite de peso').fill('77');
  await selectFormat(page, 'webp');
  await selectPreset(page, 'GitHub');
  await expect(page.getByRole('img', { name: 'Vista previa del recorte' })).toBeVisible();
  await expect(page.locator('#preset-banner-link')).toHaveAttribute('href', /github.com/);
  await prepare(page).click();
  const before = await downloadFile(page);
  expect(before.filename).toBe('sample-portrait-github.jpg');
  expect(await pixels(page, before, 'image/jpeg')).toMatchObject({ width: 500, height: 500 });
  expect(before.bytes.length).toBeLessThan(1_000_000);

  await page.getByText('Posición', { exact: true }).click();
  await page.getByLabel('Horizontal').fill('1');
  await expect(download(page)).toHaveCount(0);
  await prepare(page).click();
  const after = await downloadFile(page);
  expect(after.bytes.equals(before.bytes)).toBe(false);

  await selectPreset(page, 'Ninguno');
  await expect(page.locator('#format-picker [data-format="webp"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByLabel('Límite de peso')).toHaveValue('77');
  await expand(page, 'more-action');
  await expect(page.getByLabel('Recorte', { exact: true })).toHaveValue('original');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});

test('uses transparent formats automatically and honors a preset minimum edge', async ({ page }) => {
  await page.goto('/');
  const buffer = await transparentPng(page);
  await input(page).setInputFiles({ name: 'transparent.png', mimeType: 'image/png', buffer });
  await expect(page.locator('#format-picker [data-format="auto"]')).toHaveText('Auto (PNG)');
  await expect(page.locator('#format-note')).toHaveText('');
  await page.getByLabel('Límite de peso').fill('1');
  await expect(page.locator('#format-picker [data-format="auto"]')).toHaveText('Auto (WebP)');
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
  await expect(page.locator('#format-note')).toHaveText('El fondo transparente quedará blanco.');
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
  await page.getByLabel('Tamaño máximo').fill('200');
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
  const chooseOwn = page.getByRole('button', { name: 'Usar mi foto', exact: true });
  await expect(chooseOwn).toBeInViewport();

  const [picker] = await Promise.all([page.waitForEvent('filechooser'), chooseOwn.click()]);
  await picker.setFiles('public/sample-portrait.jpg');
  await expect(page.getByRole('button', { name: 'Cambiar foto', exact: true })).toBeVisible();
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
  await expect(page.getByText('Elige una imagen JPG, PNG, WebP, AVIF, GIF, BMP, TIFF o HEIC / HEIF.')).toBeVisible();
  await expect(download(page)).toHaveCount(0);
  await expect(prepare(page)).toHaveCount(0);

  await input(page).setInputFiles('public/sample-portrait.jpg');
  await expect(prepare(page)).toBeEnabled();
});

test('the legacy compression URL opens the same workspace with a size limit', async ({ page }) => {
  await page.goto('/compress-image/');
  await expect(page).toHaveURL('/comprimir-imagen/?size=200');
  await expect(page.getByRole('heading', { name: 'Comprimir imagen' })).toBeVisible();
  await input(page).setInputFiles('public/sample-portrait.jpg');
  await expect(page.getByLabel('Límite de peso')).toHaveValue('200');
  await expect(page.getByRole('button', { name: '200 KB', exact: true })).toHaveAttribute('aria-pressed', 'true');
});

// [path, h1, title, Spanish version]
const portuguesePages = [
  ['/pt/', 'Comprimir e converter fotos', 'Comprimir e converter imagem online grátis | FotoFormato', '/'],
  ['/pt/comprimir-imagem/', 'Reduzir o tamanho da foto', 'Reduzir foto online grátis com limite em KB ou MB', '/comprimir-imagen/'],
  ['/pt/comprimir-imagem-70-kb/', 'Comprimir imagem para 70 KB', 'Comprimir imagem para 70 KB online grátis (JPG, PNG, HEIC)', null],
  ['/pt/converter-heic-para-jpg/', 'Converter HEIC para JPG', 'Converter HEIC para JPG online grátis (sem enviar fotos)', '/heic-a-jpg/'],
  ['/pt/foto-para-pdf/', 'Converter foto para PDF', 'Converter foto para PDF online grátis (JPG, PNG, HEIC)', '/foto-a-pdf/'],
  ['/pt/foto-3x4/', 'Foto 3x4', 'Foto 3x4 online grátis: recorte e imprima em 10×15', '/foto-3x4/'],
  ['/pt/foto-perfil-whatsapp/', 'Foto de perfil do WhatsApp', 'Foto de perfil do WhatsApp online grátis, sem cortar', '/foto-perfil/whatsapp/'],
];

test('publishes the Spanish tool pages with SEO metadata, structured data and valid sitemap', async ({ page }) => {
  const pages = [
    ['/', 'Comprimir y convertir fotos', 'Comprimir y convertir imágenes online gratis | FotoFormato'],
    ['/heic-a-jpg/', 'Convertir HEIC a JPG', 'Convertir HEIC a JPG online gratis (sin subir fotos)'],
    ['/redimensionar-imagen/', 'Cambiar tamaño de imagen', 'Redimensionar imagen online gratis (px o %, sin subirla)'],
    ['/foto-a-pdf/', 'Convertir foto a PDF', 'Convertir foto a PDF online gratis (JPG, PNG, HEIC)'],
    ['/heic-a-pdf/', 'Convertir HEIC a PDF', 'Convertir HEIC a PDF online gratis (fotos del iPhone)'],
    ['/comprimir-imagen/', 'Comprimir imagen', 'Comprimir imagen online gratis con límite en KB o MB'],
    ['/comprimir-imagen-50-kb/', 'Comprimir a 50 KB', 'Comprimir imagen a 50 KB online gratis (JPG, PNG, HEIC)'],
    ['/comprimir-imagen-100-kb/', 'Comprimir a 100 KB', 'Comprimir imagen a 100 KB online gratis (JPG, PNG, HEIC)'],
    ['/comprimir-imagen-200-kb/', 'Comprimir a 200 KB', 'Comprimir imagen a 200 KB online gratis (JPG, PNG, HEIC)'],
    ['/comprimir-imagen-500-kb/', 'Comprimir a 500 KB', 'Comprimir imagen a 500 KB online gratis (JPG, PNG, HEIC)'],
    ['/comprimir-imagen-1-mb/', 'Comprimir a menos de 1 MB', 'Comprimir imagen a menos de 1 MB online gratis'],
    ['/comprimir-imagen-2-mb/', 'Comprimir a 2 MB', 'Comprimir imagen a 2 MB online gratis (JPG, PNG, HEIC)'],
    ['/foto-perfil/github/', 'Foto de perfil · GitHub', 'Foto de perfil GitHub: recortar 500×500 online gratis'],
    ['/foto-perfil/linkedin/', 'Foto de perfil · LinkedIn', 'Foto de perfil LinkedIn: recortar 400×400 online gratis'],
    ['/foto-perfil/whatsapp/', 'Foto de perfil · WhatsApp', 'Foto de perfil WhatsApp online gratis: completa sin recortar'],
    ['/foto-visa-estados-unidos/', 'Foto para visa de Estados Unidos', 'Foto para visa de Estados Unidos online gratis (DS-160)'],
    ['/foto-carnet/', 'Foto carnet 26 × 32 mm', 'Foto carnet online gratis: 26×32 mm para DNI e imprimir'],
    ['/foto-3x4/', 'Foto 3 × 4 cm', 'Foto 3x4 online gratis: recorta e imprime en 10×15'],
    ['/foto-4x4/', 'Foto 4 × 4 cm', 'Foto 4x4 online gratis: recorta e imprime en 10×15'],
    ['/foto-tamano-infantil/', 'Foto tamaño infantil 2,5 × 3 cm', 'Foto tamaño infantil online gratis: 2,5×3 cm y 40 KB'],
    ['/foto-tamano-pasaporte/', 'Foto tamaño pasaporte 3,5 × 4,5 cm', 'Foto tamaño pasaporte online gratis: 3,5×4,5 cm'],
  ];
  const sitemap = await (await page.request.get('/sitemap.xml')).text();
  for (const [path, heading, title] of pages) {
    const response = await page.request.get(path);
    expect(response.ok()).toBe(true);
    const html = await response.text();
    const canonical = `https://fotoformato.com${path}`;
    expect(html).toContain('<html lang="es">');
    expect(html).toContain(`<h1>${heading}</h1>`);
    expect(html).toContain(`<title>${title}</title>`);
    expect(title.length).toBeLessThanOrEqual(60);
    expect(html).toContain(`<link rel="canonical" href="${canonical}">`);
    expect(html).toContain('property="og:image" content="https://fotoformato.com/og-image.jpg"');
    expect(html).not.toContain('<h2 id="crop-title">');
    const jsonLdMatch = html.match(/<script type="application\/ld\+json">(.*?)<\/script>/);
    expect(jsonLdMatch).not.toBeNull();
    const graph = JSON.parse(jsonLdMatch[1])['@graph'];
    expect(graph.some((node) => Array.isArray(node['@type']) && node['@type'].includes('WebApplication'))).toBe(true);
    const faq = graph.find((node) => node['@type'] === 'FAQPage');
    expect(faq?.mainEntity.length).toBeGreaterThanOrEqual(2);
    expect(html).toContain('<article class="ff-container-narrow page-guide" id="guide">');
    for (const question of faq.mainEntity) {
      expect(html).toContain(`<summary>${question.name.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')}</summary>`);
    }
    if (path === '/') {
      expect(graph.some((node) => node['@type'] === 'WebSite')).toBe(true);
    } else {
      expect(graph.some((node) => node['@type'] === 'BreadcrumbList')).toBe(true);
    }
    expect(sitemap).toContain(`<loc>${canonical}</loc>`);
  }
  expect(sitemap.match(/<loc>/g)).toHaveLength(pages.length + portuguesePages.length + englishPages.length);
  expect((await page.request.get('/og-image.jpg')).ok()).toBe(true);
  expect((await page.request.get('/favicon.ico')).ok()).toBe(true);
  const llms = await page.request.get('/llms.txt');
  expect(llms.ok()).toBe(true);
  const llmsText = await llms.text();
  expect(llmsText).toContain('https://fotoformato.com/foto-carnet/');
  expect(llmsText).toContain('https://fotoformato.com/pt/comprimir-imagem-70-kb/');
  const carnetHtml = await (await page.request.get('/foto-carnet/')).text();
  expect(carnetHtml).toContain('TIE');
  expect(carnetHtml).toContain('NIE');
  expect(carnetHtml).toContain('pasaporte');
  expect(carnetHtml).toContain('<table>');
  const lattesHtml = await (await page.request.get('/pt/comprimir-imagem-70-kb/')).text();
  expect(lattesHtml).toContain('Currículo Lattes');
  expect(await (await page.request.get('/robots.txt')).text()).toContain('Sitemap: https://fotoformato.com/sitemap.xml');
  expect((await page.request.get('/ruta-inexistente/')).status()).toBe(404);
});

test('converts an HEIC to JPG under the chosen limit without switching tools', async ({ page }) => {
  await page.goto('/heic-a-jpg/');
  await openExample(page, 'Convertir a JPG');
  await expect(page.locator('#format-picker')).toBeHidden();
  await expect(page.locator('#format-locked')).toHaveText('JPG');
  await expect(page.getByLabel('Límite de peso')).toBeVisible();
  await page.getByLabel('Límite de peso').fill('35');
  await prepare(page, 'Convertir a JPG').click();

  const jpg = await downloadFile(page);
  expect(jpg.filename).toBe('sample-portrait.jpg');
  expect([...jpg.bytes.subarray(0, 3)]).toEqual([255, 216, 255]);
  expect(jpg.bytes.length).toBeLessThanOrEqual(35_000);
  await expect(page.locator('#export-status')).toContainText(/^JPG · \d+ × \d+ px$/);
  await expect(page.locator('#result-after')).toContainText('KB');
  await expect(page).toHaveURL('/heic-a-jpg/');
});

test('compresses on mobile with the 1 MB and 2 MB shortcuts and a custom limit', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.addInitScript(() => {
    window.OffscreenCanvas = undefined;
    const toBlob = HTMLCanvasElement.prototype.toBlob;
    let first = true;
    HTMLCanvasElement.prototype.toBlob = function (callback, type, quality) {
      toBlob.call(this, (blob) => {
        if (first && blob?.type === 'image/jpeg' && blob.size < 1_000_000) {
          first = false;
          // A JPEG exactly at the boundary can be saved with an inclusive limit.
          callback(new Blob([blob, new Uint8Array(1_000_000 - blob.size)], { type: blob.type }));
        } else {
          callback(blob);
        }
      }, type, quality);
    };
  });
  await page.goto('/comprimir-imagen/');
  await input(page).setInputFiles('public/sample-portrait.jpg');
  const unit = page.getByLabel('Unidad del límite');
  const limit = page.getByLabel('Límite de peso');
  const shortcut = page.getByRole('button', { name: 'Menos de 1 MB' });
  await expect(limit).toBeVisible();
  await shortcut.click();
  await expect(shortcut).toHaveAttribute('aria-pressed', 'true');
  await expect(unit).toHaveValue('MB');
  await expect(limit).toHaveValue('1');
  await prepare(page, 'Comprimir foto').click();
  expect((await downloadFile(page)).bytes.length).toBeLessThan(1_000_000);

  await limit.fill('0.035');
  await expect(shortcut).toHaveAttribute('aria-pressed', 'false');
  await prepare(page, 'Comprimir foto').click();
  expect((await downloadFile(page)).bytes.length).toBeLessThanOrEqual(35_000);
  await expect(page.locator('#export-status')).toContainText(/^JPG · \d+ × \d+ px$/);
  await expect(page.locator('#result-after')).toContainText('KB');

  const twoMegabytes = page.getByRole('button', { name: '2 MB', exact: true });
  await twoMegabytes.click();
  await expect(twoMegabytes).toHaveAttribute('aria-pressed', 'true');
  await expect(unit).toHaveValue('MB');
  await expect(limit).toHaveValue('2');
  await prepare(page, 'Comprimir foto').click();
  const photo = await downloadFile(page);
  expect(photo.bytes.length).toBeGreaterThan(35_000);
  expect(photo.bytes.length).toBeLessThanOrEqual(2_000_000);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);

  await twoMegabytes.click();
  await expect(twoMegabytes).toHaveAttribute('aria-pressed', 'false');
  await expect(limit).toHaveValue('');
});

test('starts with the GitHub crop and exports a compatible profile photo from HEIC', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/foto-perfil/github/');
  await openExample(page, 'Preparar para GitHub');
  await expect(page.locator('#size-action')).not.toHaveAttribute('open', '');
  await expect(page.locator('#preset-spec')).toBeVisible();
  await expect(page.locator('#preset-banner')).toBeHidden();
  await expect(page.getByRole('img', { name: 'Vista previa del recorte' })).toBeVisible();
  await expect(page.locator('#circle-guide')).toBeVisible();
  await expand(page, 'size-action');
  await expect(page.locator('[data-limit-amount="2"][data-limit-unit="MB"]')).toBeHidden();
  const settings = page.getByRole('link', { name: 'Ir a los ajustes de GitHub' });
  await expect(settings).toHaveCount(0);
  await prepare(page, 'Preparar para GitHub').click();

  const jpg = await downloadFile(page);
  expect(jpg.filename).toBe('sample-portrait-github.jpg');
  expect(jpg.bytes.length).toBeLessThan(1_000_000);
  expect(await pixels(page, jpg, 'image/jpeg')).toMatchObject({ width: 500, height: 500 });
  await expect(settings).toHaveAttribute('href', 'https://github.com/settings/profile');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
});

test('describes a file size ceiling and downloads a photo below it', async ({ page }) => {
  const cases = [
    ['/comprimir-imagen/', 'Comprimir foto', 'Peso máximo'],
    ['/pt/comprimir-imagem/', 'Comprimir foto', 'Tamanho máximo do arquivo'],
    ['/en/compress-image/', 'Compress photo', 'Max file size'],
  ];
  for (const [path, action, ceiling] of cases) {
    const response = await page.goto(path);
    await expect(page.locator('.format-ticket')).toContainText(ceiling);
    await input(page).setInputFiles('public/sample-portrait.jpg');
    await expand(page, 'size-action');
    await page.locator('#limit').fill('500');
    await prepare(page, action).click();
    const result = await downloadFile(page, page.locator('#download'));
    expect(result.bytes.length).toBeLessThan(500_000);
    expect(await response.text()).toMatch(/<title>[^<]*(?:límite|limite|limit)[^<]*<\/title>/i);
  }
});

test('preloads exact byte limits on dedicated compression pages and exports within them', async ({ page }) => {
  const cases = [
    ['/comprimir-imagen-50-kb/', 'Comprimir a 50 KB', '50', 'KB', '50 KB', 50_000],
    ['/comprimir-imagen-100-kb/', 'Comprimir a 100 KB', '100', 'KB', '100 KB', 100_000],
    ['/comprimir-imagen-200-kb/', 'Comprimir a 200 KB', '200', 'KB', '200 KB', 200_000],
    ['/comprimir-imagen-500-kb/', 'Comprimir a 500 KB', '500', 'KB', '500 KB', 500_000],
    ['/comprimir-imagen-1-mb/', 'Comprimir a menos de 1 MB', '1', 'MB', 'Menos de 1 MB', 999_999],
    ['/comprimir-imagen-2-mb/', 'Comprimir a 2 MB', '2', 'MB', '2 MB', 2_000_000],
  ];
  for (const [path, action, value, unit, chipLabel, maxBytes] of cases) {
    await page.goto(path);
    await input(page).setInputFiles('public/sample-portrait.jpg');
    await expect(page.getByLabel('Límite de peso')).toHaveValue(value);
    await expect(page.getByLabel('Unidad del límite')).toHaveValue(unit);
    await expect(page.getByRole('button', { name: chipLabel, exact: true })).toHaveAttribute('aria-pressed', 'true');
    await prepare(page, action).click();
    await expect(page.locator('#export-limit')).toContainText('Cumple el límite de peso');
    const result = await downloadFile(page);
    expect(result.bytes.length).toBeLessThanOrEqual(maxBytes);
  }
});

test('starts with the LinkedIn crop and exports a 400x400 profile photo from HEIC', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/foto-perfil/linkedin/');
  await openExample(page, 'Preparar para LinkedIn');
  await expect(page.locator('#size-action')).not.toHaveAttribute('open', '');
  await expect(page.getByRole('img', { name: 'Vista previa del recorte' })).toBeVisible();
  await expect(page.locator('#circle-guide')).toBeVisible();
  await prepare(page, 'Preparar para LinkedIn').click();

  const jpg = await downloadFile(page);
  expect(jpg.filename).toBe('sample-portrait-linkedin.jpg');
  expect(jpg.bytes.length).toBeLessThanOrEqual(8_000_000);
  expect(await pixels(page, jpg, 'image/jpeg')).toMatchObject({ width: 400, height: 400 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
});

test('keeps the tool as the whole first screen and puts the page guide below it', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  await expect(page.locator('.page-subtitle')).toHaveCount(0);
  await expect(page.locator('.tool-help')).toHaveCount(0);
  await expect(page.locator('.faq-list')).toHaveCount(0);
  await expect(page.locator('.app-trust')).toHaveCount(0);
  await expect(page.locator('#plan-summary')).toHaveCount(0);
  await expect(page.locator('#quick-links a')).toHaveCount(7);
  await expect(page.locator('#quick-links').getByRole('link', { name: '2 MB', exact: true })).toHaveAttribute('href', './comprimir-imagen-2-mb/');
  await expect(page.locator('#quick-links').getByRole('link', { name: 'Foto 3x4', exact: true })).toHaveAttribute('href', './foto-3x4/');
  await expect(page.locator('.format-ticket')).toHaveText(/JPG · PNG · HEIC\s*a\s*Lista para subir/);
  await expect(page.locator('#trust-row li')).toHaveText([
    'Tus fotos no salen de tu dispositivo',
    'Gratis y sin registro',
    'Sin marca de agua',
  ]);
  // The tool owns the first screen; the guide starts at or below the fold.
  const choose = await page.getByRole('button', { name: 'Elegir foto', exact: true }).boundingBox();
  expect(choose.y + choose.height).toBeLessThanOrEqual(800);
  expect((await page.locator('#guide').boundingBox()).y).toBeGreaterThanOrEqual(799);
  await expect(page.locator('#guide h2').first()).toBeVisible();

  await page.locator('#quick-links').getByRole('link', { name: 'Foto 3x4', exact: true }).click();
  await expect(page).toHaveURL('/foto-3x4/');
  await expect(page.getByRole('heading', { name: 'Foto 3 × 4 cm', level: 1 })).toBeVisible();

  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/comprimir-imagen-200-kb/');
  await expect(page.locator('.app-nav')).toBeVisible();
  await expect(page.locator('.app-nav a')).toHaveCount(6);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);

  const [picker] = await Promise.all([
    page.waitForEvent('filechooser'),
    page.locator('.dropzone-hint').click(),
  ]);
  await picker.setFiles('public/sample-portrait.jpg');
  await expect(page.locator('#trust-row')).toBeHidden();

  const clearLimit = page.locator('#clear-limit');
  await expect(clearLimit).toBeVisible();
  await clearLimit.click();
  await expect(page.getByLabel('Límite de peso')).toHaveValue('');

  await page.getByRole('button', { name: '200 KB', exact: true }).click();
  await prepare(page, 'Comprimir a 200 KB').click();

  await expect(page.locator('#export-result')).toBeVisible();
  await expect(page.locator('#result-before')).toContainText('KB');
  await expect(page.locator('#result-after')).toContainText('KB');
  await expect(page.locator('#export-savings')).toContainText(/^−\d+%$/);
  await expect(page.locator('#export-status')).toContainText(/^JPG · \d+ × \d+ px$/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
});

test('compresses to a small limit by reducing pixels instead of destroying quality', async ({ page }) => {
  await page.goto('/comprimir-imagen-50-kb/');
  await input(page).setInputFiles('public/sample-portrait.jpg');
  await prepare(page, 'Comprimir a 50 KB').click();
  const jpg = await downloadFile(page);
  expect(jpg.bytes.length).toBeLessThanOrEqual(50_000);
  // Uses most of the budget instead of leaving a quarter unused.
  expect(jpg.bytes.length).toBeGreaterThan(40_000);
  const { width, height } = await pixels(page, jpg, 'image/jpeg');
  expect(width).toBeLessThan(1536);
  await expect(page.locator('#export-limit')).toHaveText(`Cumple el límite de peso · 1536 × 1024 px → ${width} × ${height} px`);
  expect(width / height).toBeCloseTo(1536 / 1024, 1);
});

test('saves an opaque PNG as JPG under a byte limit and keeps WebP for real transparency', async ({ page }) => {
  await page.goto('/comprimir-imagen-200-kb/');
  const opaque = await page.evaluate(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 120;
    canvas.height = 80;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#336699';
    ctx.fillRect(0, 0, 120, 80);
    return canvas.toDataURL('image/png').split(',')[1];
  });
  await input(page).setInputFiles({ name: 'opaque.png', mimeType: 'image/png', buffer: Buffer.from(opaque, 'base64') });
  await prepare(page, 'Comprimir a 200 KB').click();
  expect((await downloadFile(page)).filename).toBe('opaque.jpg');

  await input(page).setInputFiles({ name: 'logo.png', mimeType: 'image/png', buffer: await transparentPng(page) });
  await prepare(page, 'Comprimir a 200 KB').click();
  expect((await downloadFile(page)).filename).toBe('logo.webp');
});

test('?notrack disables analytics in this browser and ?track enables it again', async ({ page }) => {
  await page.goto('/?notrack');
  expect(await page.evaluate(() => localStorage.getItem('umami.disabled'))).toBe('1');
  await page.goto('/comprimir-imagen/');
  expect(await page.evaluate(() => localStorage.getItem('umami.disabled'))).toBe('1');
  await page.goto('/?track');
  expect(await page.evaluate(() => localStorage.getItem('umami.disabled'))).toBeNull();
  const html = await (await page.request.get('/')).text();
  expect(html).toContain('data-domains="fotoformato.com"');
});

test('prepares document photos with exact size, weight and a printable 10x15 sheet', async ({ page }) => {
  const cases = [
    ['/foto-visa-estados-unidos/', 'Preparar foto para la visa', 'visa-us', { width: 1024, height: 1024 }, 240_000, { width: 1181, height: 1772 }],
    ['/foto-carnet/', 'Preparar foto carnet', 'carnet-es', { width: 307, height: 378 }, null, { width: 1181, height: 1772 }],
    ['/foto-3x4/', 'Preparar foto 3x4', 'foto-3x4', { width: 354, height: 472 }, null, { width: 1772, height: 1181 }],
    ['/foto-4x4/', 'Preparar foto 4x4', 'foto-4x4', { width: 472, height: 472 }, null, { width: 1181, height: 1772 }],
    ['/foto-tamano-infantil/', 'Preparar foto infantil', 'infantil-mx', { width: 300, height: 360 }, 40_000, { width: 1181, height: 1772 }],
    ['/foto-tamano-pasaporte/', 'Preparar foto pasaporte', 'pasaporte-35x45', { width: 420, height: 540 }, 50_000, { width: 1181, height: 1772 }],
  ];
  for (const [path, action, id, size, maxBytes, sheetSize] of cases) {
    await page.goto(path);
    await input(page).setInputFiles('public/sample-portrait.jpg');
    await expect(page.locator('#face-guide')).toBeVisible();
    await expect(page.locator('#circle-guide')).toBeHidden();
    await prepare(page, action).click();

    const photo = await downloadFile(page);
    expect(photo.filename).toBe(`sample-portrait-${id}.jpg`);
    if (maxBytes) expect(photo.bytes.length).toBeLessThanOrEqual(maxBytes);
    expect(await pixels(page, photo, 'image/jpeg')).toMatchObject(size);

    const sheetButton = page.getByRole('button', { name: 'Lámina 10 × 15 cm para imprimir' });
    await expect(sheetButton).toBeVisible();
    const [file] = await Promise.all([page.waitForEvent('download'), sheetButton.click()]);
    expect(file.suggestedFilename()).toBe(`sample-portrait-${id}-lamina-10x15.jpg`);
    const sheet = { bytes: await readFile(await file.path()) };
    expect(await pixels(page, sheet, 'image/jpeg')).toMatchObject({ ...sheetSize, firstPixel: [255, 255, 255, 255] });
  }

  await page.goto('/');
  await input(page).setInputFiles('public/sample-portrait.jpg');
  await prepare(page).click();
  await expect(download(page)).toBeVisible();
  await expect(page.locator('#print-sheet')).toBeHidden();
});

function pdfInfo(bytes) {
  const text = bytes.toString('latin1');
  return {
    header: text.slice(0, 8),
    pages: (text.match(/\/Type \/Page\b/g) ?? []).length,
    mediaBox: text.match(/\/MediaBox \[([^\]]+)\]/)?.[1],
    image: text.match(/\/Width (\d+) \/Height (\d+)/)?.slice(1).map(Number),
    eof: text.trimEnd().endsWith('%%EOF'),
  };
}

test('converts a photo or an iPhone HEIC to a one-page A4 or Letter PDF within a size limit', async ({ page }) => {
  await page.goto('/foto-a-pdf/');
  await expect(page.locator('#file')).not.toHaveAttribute('accept', /pdf/);
  await input(page).setInputFiles('public/sample-portrait.jpg');
  await expect(page.locator('#format-locked')).toHaveText('PDF');
  await expect(page.getByLabel('Página')).toHaveValue('a4');
  await prepare(page, 'Convertir a PDF').click();
  let pdf = await downloadFile(page);
  expect(pdf.filename).toBe('sample-portrait.pdf');
  expect(pdfInfo(pdf.bytes)).toEqual({
    header: '%PDF-1.4', pages: 1, mediaBox: '0 0 841.89 595.28', image: [1536, 1024], eof: true,
  });

  await page.getByLabel('Página').selectOption('letter');
  await expand(page, 'size-action');
  await page.getByLabel('Límite de peso').fill('100');
  await prepare(page, 'Convertir a PDF').click();
  pdf = await downloadFile(page);
  expect(pdf.bytes.length).toBeLessThanOrEqual(100_000);
  expect(pdfInfo(pdf.bytes)).toMatchObject({ pages: 1, mediaBox: '0 0 792 612', eof: true });

  await page.goto('/heic-a-pdf/');
  await openExample(page, 'Convertir a PDF');
  await prepare(page, 'Convertir a PDF').click();
  pdf = await downloadFile(page);
  expect(pdf.filename).toBe('sample-portrait.pdf');
  expect(pdfInfo(pdf.bytes)).toMatchObject({ header: '%PDF-1.4', pages: 1, image: [1536, 1024] });

  await page.goto('/');
  await input(page).setInputFiles('public/sample-portrait.jpg');
  await expect(page.getByLabel('Página')).toBeHidden();
  await selectFormat(page, 'pdf');
  await expect(page.getByLabel('Página')).toBeVisible();
});

const near = (pixel, [r, g, b]) => pixel.slice(0, 3).every((value, index) => Math.abs(value - [r, g, b][index]) <= 8);

test('fits the whole photo in the WhatsApp square with a blurred, white or no fill', async ({ page }) => {
  await page.goto('/foto-perfil/whatsapp/');
  await input(page).setInputFiles('public/sample-portrait.jpg');
  await expect(page.getByLabel('Foto completa', { exact: true })).toBeChecked();
  await expect(page.locator('#circle-guide')).toBeVisible();
  await expect(page.locator('#resize-action')).toBeHidden();
  await prepare(page, 'Preparar para WhatsApp').click();
  let photo = await downloadFile(page);
  expect(photo.filename).toBe('sample-portrait-whatsapp.jpg');
  let output = await pixels(page, photo, 'image/jpeg');
  expect(output).toMatchObject({ width: 640, height: 640 });
  expect(near(output.firstPixel, [255, 255, 255]) || near(output.firstPixel, [0, 0, 0])).toBe(false);

  await page.getByLabel('Relleno de la foto completa').selectOption('#ffffff');
  await prepare(page, 'Preparar para WhatsApp').click();
  output = await pixels(page, await downloadFile(page), 'image/jpeg');
  expect(near(output.firstPixel, [255, 255, 255])).toBe(true);

  await page.getByLabel('Foto completa', { exact: true }).uncheck();
  await expect(page.getByLabel('Relleno de la foto completa')).toBeHidden();
  await prepare(page, 'Preparar para WhatsApp').click();
  photo = await downloadFile(page);
  output = await pixels(page, photo, 'image/jpeg');
  expect(output).toMatchObject({ width: 640, height: 640 });
  expect(near(output.firstPixel, [255, 255, 255])).toBe(false);
});

test('resizes by percentage or exact pixels, crops or pads a new proportion and warns when enlarging', async ({ page }) => {
  await page.goto('/redimensionar-imagen/');
  await input(page).setInputFiles('public/sample-portrait.jpg');
  await expect(page.locator('#resize-action')).toHaveAttribute('open', '');
  await page.getByRole('button', { name: '50 %' }).click();
  await expect(page.getByLabel('Ancho')).toHaveValue('768');
  await expect(page.getByLabel('Alto')).toHaveValue('512');
  await prepare(page, 'Cambiar tamaño').click();
  expect(await pixels(page, await downloadFile(page), 'image/jpeg')).toMatchObject({ width: 768, height: 512 });

  await page.getByRole('button', { name: '50 %' }).click();
  await page.getByLabel('Ancho').fill('1000');
  await expect(page.getByLabel('Alto')).toHaveValue('667');
  await prepare(page, 'Cambiar tamaño').click();
  expect(await pixels(page, await downloadFile(page), 'image/jpeg')).toMatchObject({ width: 1000, height: 667 });

  await page.getByLabel('Mantener proporción').uncheck();
  await page.getByLabel('Alto').fill('1000');
  await expect(page.locator('#resize-note')).toContainText('se recorta');
  await expect(page.getByRole('img', { name: 'Vista previa del recorte' })).toBeVisible();
  await prepare(page, 'Cambiar tamaño').click();
  let output = await pixels(page, await downloadFile(page), 'image/jpeg');
  expect(output).toMatchObject({ width: 1000, height: 1000 });
  expect(near(output.firstPixel, [0, 0, 0])).toBe(false);

  await page.getByLabel('Foto completa', { exact: true }).check();
  await page.getByLabel('Relleno de la foto completa').selectOption('#000000');
  await prepare(page, 'Cambiar tamaño').click();
  output = await pixels(page, await downloadFile(page), 'image/jpeg');
  expect(output).toMatchObject({ width: 1000, height: 1000 });
  expect(near(output.firstPixel, [0, 0, 0])).toBe(true);

  await page.getByLabel('Mantener proporción').check();
  await page.getByLabel('Ancho').fill('3000');
  await expect(page.getByLabel('Alto')).toHaveValue('2000');
  await expect(page.locator('#resize-note')).toContainText('Ampliar no añade detalle');
  await prepare(page, 'Cambiar tamaño').click();
  expect(await pixels(page, await downloadFile(page), 'image/jpeg')).toMatchObject({ width: 3000, height: 2000 });
});

function zipEntries(bytes) {
  const entries = [];
  let offset = 0;
  while (bytes.readUInt32LE(offset) === 0x04034b50) {
    const size = bytes.readUInt32LE(offset + 18);
    const nameLength = bytes.readUInt16LE(offset + 26);
    const name = bytes.subarray(offset + 30, offset + 30 + nameLength).toString('utf8');
    const start = offset + 30 + nameLength;
    entries.push({ name, data: bytes.subarray(start, start + size) });
    offset = start + size;
  }
  return entries;
}

test('prepares several photos at once into a ZIP, or into one multi-page PDF', async ({ page }) => {
  await page.goto('/comprimir-imagen-100-kb/');
  const png = await transparentPng(page, 120);
  await input(page).setInputFiles([
    { name: 'sample-portrait.jpg', mimeType: 'image/jpeg', buffer: await readFile('public/sample-portrait.jpg') },
    { name: 'sample-portrait.heic', mimeType: 'image/heic', buffer: await readFile('public/sample-portrait.heic') },
    { name: 'logo.png', mimeType: 'image/png', buffer: png },
    { name: 'roto.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('no es una imagen') },
  ]);
  await expect(page.locator('#batch-note')).toContainText('4 fotos seleccionadas');
  await expect(page.getByRole('button', { name: 'La mitad' })).toBeHidden();
  await prepare(page, 'Preparar 4 fotos').click();
  const zipLink = page.getByRole('link', { name: 'Descargar ZIP (3 fotos)' });
  await expect(zipLink).toBeVisible();
  await expect(page.locator('#export-error')).toContainText('roto.jpg');
  const [zipFile] = await Promise.all([page.waitForEvent('download'), zipLink.click()]);
  expect(zipFile.suggestedFilename()).toBe('fotoformato-3-fotos.zip');
  const entries = zipEntries(await readFile(await zipFile.path()));
  expect(entries.map(({ name }) => name)).toEqual(['sample-portrait.jpg', 'sample-portrait-2.jpg', 'logo.webp']);
  for (const { data } of entries) expect(data.length).toBeLessThanOrEqual(100_000);
  expect([...entries[1].data.subarray(0, 3)]).toEqual([255, 216, 255]);
  expect(entries[2].data.subarray(8, 12).toString('latin1')).toBe('WEBP');

  await page.goto('/foto-a-pdf/');
  await input(page).setInputFiles(['public/sample-portrait.jpg', 'public/sample-portrait.heic']);
  await expand(page, 'size-action');
  await page.getByLabel('Límite de peso').fill('300');
  await prepare(page, 'Preparar 2 fotos').click();
  const pdfLink = page.getByRole('link', { name: 'Descargar PDF (2 páginas)' });
  const [pdfFile] = await Promise.all([page.waitForEvent('download'), pdfLink.click()]);
  const pdf = await readFile(await pdfFile.path());
  expect(pdf.length).toBeLessThanOrEqual(300_000);
  expect(pdfInfo(pdf)).toMatchObject({ header: '%PDF-1.4', pages: 2, eof: true });

  await input(page).setInputFiles('public/sample-portrait.jpg');
  await expect(page.locator('#batch-note')).toBeHidden();
  await prepare(page, 'Convertir a PDF').click();
  await expect(download(page)).toBeVisible();
});

test('publishes the Brazilian Portuguese pages with hreflang to their Spanish versions', async ({ page }) => {
  const sitemap = await (await page.request.get('/sitemap.xml')).text();
  for (const [path, heading, title, spanish] of portuguesePages) {
    const html = await (await page.request.get(path)).text();
    expect(html).toContain('<html lang="pt-BR">');
    expect(html).toContain('<meta property="og:locale" content="pt_BR">');
    expect(html).toContain(`<h1>${heading}</h1>`);
    expect(html).toContain(`<title>${title}</title>`);
    expect(title.length).toBeLessThanOrEqual(60);
    expect(html).toContain('<h2>Perguntas frequentes</h2>');
    expect(sitemap).toContain(`<loc>https://fotoformato.com${path}</loc>`);
    const graph = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1])['@graph'];
    const app = graph.find((node) => Array.isArray(node['@type']) && node['@type'].includes('WebApplication'));
    expect(app.inLanguage).toBe('pt-BR');
    if (!spanish) {
      expect(html).not.toContain('hreflang="es" href');
      continue;
    }
    const pair = [
      `<link rel="alternate" hreflang="es" href="https://fotoformato.com${spanish}">`,
      `<link rel="alternate" hreflang="pt-BR" href="https://fotoformato.com${path}">`,
      `<link rel="alternate" hreflang="x-default" href="https://fotoformato.com${spanish}">`,
    ];
    const spanishHtml = await (await page.request.get(spanish)).text();
    for (const link of pair) {
      expect(html).toContain(link);
      expect(spanishHtml).toContain(link);
    }
  }
});

// Spanish words that must not show up anywhere on a /pt/ page.
const spanishLeftovers = /\b(Elegir|Elige|Descargar|Cambiar|Procesando|Límite|Calidad|Ninguno|Quitar|Mantener|Ancho|Alto|Tamaño|Fondo|Vista previa|Hasta|Garantías|arrastra|Probar|seleccionadas|No se pudo|ppp)\b/;

test('shows the editor in Portuguese, including the text it writes while working', async ({ page }) => {
  await page.goto('/pt/');
  await expect(page.locator('.app-nav a')).toHaveCount(5);
  await expect(page.locator('#quick-links a')).toHaveCount(5);
  expect(await page.locator('body').innerText()).not.toMatch(spanishLeftovers);

  await page.goto('/pt/comprimir-imagem-70-kb/');
  expect(await page.locator('body').innerText()).not.toMatch(spanishLeftovers);

  await input(page).setInputFiles({ name: 'roto.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('não é uma imagem') });
  await expect(page.locator('#file-status')).toContainText('Escolha uma imagem JPG, PNG');

  await input(page).setInputFiles('public/sample-portrait.jpg');
  await expand(page, 'resize-action');
  await expand(page, 'more-action');
  await prepare(page, 'Comprimir para 70 KB').click();
  const link = page.getByRole('link', { name: 'Baixar foto', exact: true });
  const [file] = await Promise.all([page.waitForEvent('download'), link.click()]);
  expect((await readFile(await file.path())).length).toBeLessThanOrEqual(70_000);
  expect(await page.locator('body').innerText()).not.toMatch(spanishLeftovers);

  await page.goto('/pt/foto-para-pdf/');
  await input(page).setInputFiles(['public/sample-portrait.jpg', 'public/sample-portrait.heic']);
  await expect(page.locator('#batch-note')).toContainText('2 fotos selecionadas');
  await prepare(page, 'Preparar 2 fotos').click();
  await expect(page.getByRole('link', { name: 'Baixar PDF (2 páginas)' })).toBeVisible();
  expect(await page.locator('body').innerText()).not.toMatch(spanishLeftovers);

  await page.goto('/pt/foto-3x4/');
  await page.getByRole('button', { name: 'Testar com um exemplo' }).click();
  await prepare(page, 'Preparar foto 3x4').click();
  await expect(page.getByRole('button', { name: 'Folha 10 × 15 cm para imprimir' })).toBeVisible();
  await expect(page.locator('#preset-spec-note')).toHaveText('3 × 4 cm · 354 × 472 px a 300 dpi');
  expect(await page.locator('body').innerText()).not.toMatch(spanishLeftovers);
});

test('shares the exported file with the Web Share API only when the browser can share it', async ({ page }) => {
  await page.goto('/');
  await input(page).setInputFiles('public/sample-portrait.jpg');
  await prepare(page).click();
  await expect(download(page)).toBeVisible();
  await expect(page.locator('#share')).toBeHidden();

  await page.addInitScript(() => {
    window.__shared = [];
    navigator.canShare = ({ files }) => files.every((file) => file.type.startsWith('image/') || file.type === 'application/pdf');
    navigator.share = async ({ files }) => {
      window.__shared.push(...files.map((file) => ({ name: file.name, type: file.type, size: file.size })));
    };
  });
  await page.goto('/');
  await input(page).setInputFiles('public/sample-portrait.jpg');
  await prepare(page).click();
  const share = page.getByRole('button', { name: 'Compartir', exact: true });
  await expect(share).toBeVisible();
  await share.click();
  await expect.poll(() => page.evaluate(() => window.__shared)).toEqual([
    { name: 'sample-portrait.jpg', type: 'image/jpeg', size: expect.any(Number) },
  ]);

  await input(page).setInputFiles(['public/sample-portrait.jpg', 'public/sample-portrait.heic']);
  await prepare(page, 'Preparar 2 fotos').click();
  await expect(page.getByRole('link', { name: 'Descargar ZIP (2 fotos)' })).toBeVisible();
  await expect(share).toBeHidden();
});

async function sampleCornerAndCenter(page, { bytes }, mime) {
  return page.evaluate(async ({ data, mime }) => {
    const image = new Image();
    image.src = `data:${mime};base64,${data}`;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(image, 0, 0);
    const pick = (x, y) => Array.from(ctx.getImageData(x, y, 1, 1).data);
    return {
      width: canvas.width,
      height: canvas.height,
      topLeft: pick(4, 4),
      topRight: pick(canvas.width - 5, 4),
      center: pick(Math.floor(canvas.width / 2), Math.floor(canvas.height / 2)),
    };
  }, { data: bytes.toString('base64'), mime });
}

test('applies optional local white background only on document presets without external requests', async ({ page }) => {
  const requests = [];
  page.on('request', (req) => requests.push(req.url()));

  await page.goto('/');
  await input(page).setInputFiles('public/sample-portrait.jpg');
  await expect(page.locator('#white-bg-row')).toBeHidden();

  await page.goto('/foto-perfil/linkedin/');
  await input(page).setInputFiles('public/sample-portrait.jpg');
  await expect(page.locator('#white-bg-row')).toBeHidden();

  requests.length = 0;
  await page.goto('/foto-carnet/');
  await input(page).setInputFiles('public/sample-portrait.jpg');
  await expect(page.locator('#white-bg-row')).toBeVisible();
  expect(requests.filter((u) => /mediapipe|selfie_segmenter/.test(u))).toEqual([]);

  await prepare(page, 'Preparar foto carnet').click();
  const original = await sampleCornerAndCenter(page, await downloadFile(page), 'image/jpeg');
  expect(Math.min(...original.topLeft.slice(0, 3))).toBeLessThan(235);

  const segmentRequests = [];
  const capture = (req) => segmentRequests.push(req.url());
  page.on('request', capture);
  await page.locator('#white-bg').check();
  await expect(page.locator('#white-bg')).toBeEnabled({ timeout: 20_000 });
  await expect(page.locator('#white-bg-status')).toHaveText('', { timeout: 20_000 });
  page.off('request', capture);

  const hosts = segmentRequests.map((u) => new URL(u).hostname);
  expect(hosts.every((h) => h === '127.0.0.1' || h === 'localhost')).toBe(true);
  expect(segmentRequests.some((u) => u.includes('/mediapipe/vision_wasm_internal.wasm'))).toBe(true);
  expect(segmentRequests.some((u) => u.includes('/models/selfie_segmenter.tflite'))).toBe(true);

  await prepare(page, 'Preparar foto carnet').click();
  const whitened = await sampleCornerAndCenter(page, await downloadFile(page), 'image/jpeg');
  expect(whitened.topLeft[0]).toBeGreaterThanOrEqual(240);
  expect(whitened.topLeft[1]).toBeGreaterThanOrEqual(240);
  expect(whitened.topLeft[2]).toBeGreaterThanOrEqual(240);
  expect(whitened.topRight[0]).toBeGreaterThanOrEqual(240);
  expect(whitened.topRight[1]).toBeGreaterThanOrEqual(240);
  expect(whitened.topRight[2]).toBeGreaterThanOrEqual(240);
  expect(Math.min(...whitened.center.slice(0, 3))).toBeLessThan(220);

  await page.locator('#white-bg').uncheck();
  await prepare(page, 'Preparar foto carnet').click();
  const restored = await sampleCornerAndCenter(page, await downloadFile(page), 'image/jpeg');
  expect(Math.min(...restored.topLeft.slice(0, 3))).toBeLessThan(235);
});

// [path, h1, title, Spanish version]
const englishPages = [
  ['/en/', 'Compress and convert photos', 'Compress & convert images online free | FotoFormato', '/'],
  ['/en/heic-to-jpg/', 'Convert HEIC to JPG', 'Convert HEIC to JPG online free (no file upload)', '/heic-a-jpg/'],
  ['/en/compress-image/', 'Compress image', 'Compress image online free with a KB or MB limit', '/comprimir-imagen/'],
  ['/en/photo-to-pdf/', 'Convert photo to PDF', 'Convert photo to PDF online free (JPG, PNG, HEIC)', '/foto-a-pdf/'],
  ['/en/us-visa-photo/', 'US visa photo (DS-160)', 'US visa photo online free (DS-160 600×600 & print)', '/foto-visa-estados-unidos/'],
];

test('publishes the English pages with symmetric 3-way hreflang and valid sitemap', async ({ page }) => {
  const sitemap = await (await page.request.get('/sitemap.xml')).text();
  for (const [path, heading, title, spanish] of englishPages) {
    const html = await (await page.request.get(path)).text();
    expect(html).toContain('<html lang="en">');
    expect(html).toContain('<meta property="og:locale" content="en_US">');
    expect(html).toContain(`<h1>${heading}</h1>`);
    expect(html).toContain(`<title>${title}</title>`);
    expect(title.length).toBeLessThanOrEqual(60);
    expect(html).toContain('<h2>Frequently asked questions</h2>');
    expect(sitemap).toContain(`<loc>https://fotoformato.com${path}</loc>`);
    const graph = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1])['@graph'];
    const app = graph.find((node) => Array.isArray(node['@type']) && node['@type'].includes('WebApplication'));
    expect(app.inLanguage).toBe('en');

    const spanishHtml = await (await page.request.get(spanish)).text();
    const expected = [
      `<link rel="alternate" hreflang="es" href="https://fotoformato.com${spanish}">`,
      `<link rel="alternate" hreflang="en" href="https://fotoformato.com${path}">`,
      `<link rel="alternate" hreflang="x-default" href="https://fotoformato.com${spanish}">`,
    ];
    const ptCounterpart = portuguesePages.find(([, , , esPath]) => esPath === spanish)?.[0];
    if (ptCounterpart) {
      expected.push(`<link rel="alternate" hreflang="pt-BR" href="https://fotoformato.com${ptCounterpart}">`);
    }
    for (const link of expected) {
      expect(html).toContain(link);
      expect(spanishHtml).toContain(link);
    }
    if (ptCounterpart) {
      const ptHtml = await (await page.request.get(ptCounterpart)).text();
      for (const link of expected) expect(ptHtml).toContain(link);
    }
  }
});

test('shows the editor in English, including dynamic messages and batch outputs', async ({ page }) => {
  await page.goto('/en/heic-to-jpg/');
  expect(await page.locator('.brand').innerText()).toBe('FotoFormato');
  expect(await page.locator('body').innerText()).not.toMatch(spanishLeftovers);
  await page.getByRole('button', { name: 'Try example' }).click();
  await expect(page.getByText('Example photo', { exact: true })).toBeVisible();
  await expect(prepare(page, 'Convert to JPG')).toBeEnabled();
  await prepare(page, 'Convert to JPG').click();
  const jpgLink = page.getByRole('link', { name: 'Download photo', exact: true });
  await expect(jpgLink).toBeVisible();
  expect(await page.locator('body').innerText()).not.toMatch(spanishLeftovers);

  await page.goto('/en/us-visa-photo/');
  await input(page).setInputFiles('public/sample-portrait.jpg');
  await expect(page.locator('#white-bg-row')).toContainText('White background');
  await prepare(page, 'Prepare visa photo').click();
  await expect(page.getByRole('button', { name: '4 × 6 in printable sheet' })).toBeVisible();
  await expect(page.locator('#preset-spec-note')).toHaveText('Square 600–1200 px · JPG · Max 240 KB');
  expect(await page.locator('body').innerText()).not.toMatch(spanishLeftovers);

  await page.goto('/en/photo-to-pdf/');
  await input(page).setInputFiles(['public/sample-portrait.jpg', 'public/sample-portrait.heic']);
  await expect(page.locator('#batch-note')).toContainText('2 photos selected');
  await prepare(page, 'Prepare 2 photos').click();
  await expect(page.getByRole('link', { name: 'Download PDF (2 pages)' })).toBeVisible();
  expect(await page.locator('body').innerText()).not.toMatch(spanishLeftovers);
});

test('keeps working offline after the Service Worker installs', async ({ page, context }) => {
  const swResponse = await page.request.get('/sw.js');
  expect(swResponse.ok()).toBe(true);
  await page.goto('/en/');
  await page.waitForFunction(async () => {
    const reg = await navigator.serviceWorker?.ready;
    return Boolean(reg && navigator.serviceWorker.controller);
  });

  await context.setOffline(true);
  try {
    await page.reload();
    await expect(page.getByRole('heading', { name: 'Compress and convert photos' })).toBeVisible();
    await input(page).setInputFiles('public/sample-portrait.jpg');
    await prepare(page, 'Prepare photo').click();
    const link = page.getByRole('link', { name: 'Download photo', exact: true });
    await expect(link).toBeVisible();
    const [file] = await Promise.all([page.waitForEvent('download'), link.click()]);
    const bytes = await readFile(await file.path());
    expect([...bytes.subarray(0, 3)]).toEqual([255, 216, 255]);
  } finally {
    await context.setOffline(false);
  }
});

test('keeps the primary CTA sticky inside the mobile viewport without horizontal overflow', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto('/foto-carnet/');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);

  await input(page).setInputFiles('public/sample-portrait.jpg');
  await expect(prepare(page, 'Preparar foto carnet')).toBeInViewport();
  await prepare(page, 'Preparar foto carnet').click();
  await expect(download(page)).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
});

test('reports Web Vitals at most once on page hide instead of per interaction', async ({ page }) => {
  await page.addInitScript(() => {
    window.__umamiEvents = [];
    window.umami = {
      track: (name, data) => window.__umamiEvents.push({ name, data }),
    };
  });
  await page.goto('/');
  await openExample(page);
  await page.getByRole('button', { name: 'La mitad' }).click();
  await prepare(page).click();
  await expect(download(page)).toBeVisible();

  const beforeHide = await page.evaluate(() =>
    window.__umamiEvents.filter((e) => ['lcp', 'cls', 'inp'].includes(e.name)),
  );
  expect(beforeHide).toEqual([]);

  await page.evaluate(() => {
    window.dispatchEvent(new Event('pagehide'));
    window.dispatchEvent(new Event('pagehide'));
  });

  const afterHide = await page.evaluate(() =>
    window.__umamiEvents.filter((e) => ['lcp', 'cls', 'inp'].includes(e.name)),
  );
  const counts = afterHide.reduce((acc, e) => ({ ...acc, [e.name]: (acc[e.name] ?? 0) + 1 }), {});
  expect(counts.cls).toBe(1);
  expect(counts.lcp ?? 0).toBeLessThanOrEqual(1);
  expect(counts.inp ?? 0).toBeLessThanOrEqual(1);
});

test('places the single ad slot below the editor, before the guide, and hides it until Google fills it', async ({ page }) => {
  for (const [path, label] of [['/foto-carnet/', 'Publicidad'], ['/pt/foto-3x4/', 'Publicidade'], ['/en/us-visa-photo/', 'Advertisement']]) {
    await page.goto(path);
    const slot = page.locator('aside.ad-slot');
    await expect(slot).toHaveCount(1);
    await expect(slot).toHaveAttribute('aria-label', label);
    await expect(slot.locator('ins.adsbygoogle[data-ad-slot="1081285282"]')).toHaveCount(1);
    const order = await page.evaluate(() => {
      const ad = document.querySelector('aside.ad-slot');
      const follows = (a, b) => Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
      return {
        afterEditor: follows(document.querySelector('#workspace'), ad),
        insideEditor: Boolean(ad.closest('#workspace')),
        beforeGuide: follows(ad, document.querySelector('#guide')),
      };
    });
    expect(order).toEqual({ afterEditor: true, insideEditor: false, beforeGuide: true });
    // AdSense is blocked in tests, so the slot must not show an empty labelled box.
    await expect(slot.locator('.ad-label')).toBeHidden();
  }
});
