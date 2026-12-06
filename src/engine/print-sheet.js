// Builds a 10 × 15 cm print sheet (300 ppi) with as many copies of a document
// photo as fit, so it can be printed as a normal photo at any shop or kiosk.

const PPI = 300;
const SHEET_MM = [100, 150];
const MARGIN_MM = 4;
const GAP_MM = 2;

export const mmToPx = (mm) => Math.round((mm / 25.4) * PPI);

export function sheetLayout({ width, height }) {
  const fit = (sheetW, sheetH) => {
    const cols = Math.floor((sheetW - 2 * MARGIN_MM + GAP_MM) / (width + GAP_MM));
    const rows = Math.floor((sheetH - 2 * MARGIN_MM + GAP_MM) / (height + GAP_MM));
    return { sheetW, sheetH, cols, rows, count: Math.max(0, cols) * Math.max(0, rows) };
  };
  const portrait = fit(SHEET_MM[0], SHEET_MM[1]);
  const landscape = fit(SHEET_MM[1], SHEET_MM[0]);
  return landscape.count > portrait.count ? landscape : portrait;
}

async function loadImage(blob) {
  if (typeof createImageBitmap === 'function') return createImageBitmap(blob);
  const url = URL.createObjectURL(blob);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    return image;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function buildPrintSheet(photo, size) {
  const layout = sheetLayout(size);
  if (!layout.count) throw new Error('La foto no cabe en una lámina de 10 × 15 cm.');
  const canvas = document.createElement('canvas');
  canvas.width = mmToPx(layout.sheetW);
  canvas.height = mmToPx(layout.sheetH);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.imageSmoothingQuality = 'high';

  const image = await loadImage(photo);
  const w = mmToPx(size.width);
  const h = mmToPx(size.height);
  const gap = mmToPx(GAP_MM);
  const gridW = layout.cols * w + (layout.cols - 1) * gap;
  const gridH = layout.rows * h + (layout.rows - 1) * gap;
  const left = Math.round((canvas.width - gridW) / 2);
  const top = Math.round((canvas.height - gridH) / 2);

  ctx.strokeStyle = '#c8c8c8';
  ctx.lineWidth = 1;
  for (let row = 0; row < layout.rows; row += 1) {
    for (let col = 0; col < layout.cols; col += 1) {
      const x = left + col * (w + gap);
      const y = top + row * (h + gap);
      ctx.drawImage(image, x, y, w, h);
      // Thin cut line just outside the photo.
      ctx.strokeRect(x - 0.5, y - 0.5, w + 1, h + 1);
    }
  }
  image.close?.();

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.95));
  canvas.width = canvas.height = 0;
  if (!blob) throw new Error('El navegador no pudo crear la lámina.');
  return { blob, count: layout.count };
}
