import { checkAbort } from './cancellation.js';
import { formats } from './formats.js';
import { cropArea } from './geometry.js';

export function paint(canvas, image, area, background) {
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('El navegador no pudo dibujar la imagen.');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (background) {
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(image, area.x, area.y, area.width, area.height, 0, 0, canvas.width, canvas.height);
}

async function encode(canvas, format, quality) {
  const { mime, encoder, fallbackEncoder } = format;
  if (encoder === 'canvas') {
    const blob = canvas.convertToBlob
      ? await canvas.convertToBlob({ type: mime, quality })
      : await new Promise((resolve) => canvas.toBlob(resolve, mime, quality));
    if (blob?.size && blob.type === mime) return blob;
    if (!fallbackEncoder) throw new Error(`El navegador no pudo guardar la imagen en formato ${format.label}.`);
  }

  const { encoders } = await import('./codecs.js');
  const pixels = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height);
  const bytes = await encoders[fallbackEncoder ?? encoder](pixels, quality);
  return new Blob([bytes], { type: mime });
}

async function fitQuality(canvas, format, { limit, quality, signal }) {
  checkAbort(signal);
  const full = await encode(canvas, format, quality);
  if (full.size <= limit || !format.quality || quality <= 0.1) return full;

  let low = 0.1;
  let high = quality;
  let best = await encode(canvas, format, low);
  if (best.size > limit) return best;

  for (let attempt = 0; attempt < 4; attempt += 1) {
    checkAbort(signal);
    const candidateQuality = (low + high) / 2;
    const candidate = await encode(canvas, format, candidateQuality);
    if (candidate.size <= limit) {
      best = candidate;
      low = candidateQuality;
    } else {
      high = candidateQuality;
    }
  }
  return best;
}

export async function encodePhoto(canvas, source, settings, signal) {
  const { format, edge, minEdge, limit, quality, ratio, crop } = settings;
  const region = cropArea(source, ratio, crop);
  const longest = Math.max(region.width, region.height);
  const minimum = minEdge / longest;
  let scale = Math.max(minimum, Math.min(1, edge / longest));

  try {
    while (true) {
      checkAbort(signal);
      canvas.width = Math.max(1, Math.round(region.width * scale));
      canvas.height = Math.max(1, Math.round(region.height * scale));
      paint(canvas, source.image, region, formats[format].background);

      const blob = await fitQuality(canvas, formats[format], { limit, quality, signal });
      checkAbort(signal);
      if (blob.size <= limit) return { blob, width: canvas.width, height: canvas.height };
      if (scale === minimum || (canvas.width === 1 && canvas.height === 1)) {
        throw new Error('La imagen supera el peso máximo con las dimensiones requeridas. Aumenta el límite o cambia el formato.');
      }

      const reduction = Math.max(0.5, Math.min(0.85, Math.sqrt(limit / blob.size)));
      scale = Math.max(minimum, scale * reduction);
    }
  } finally {
    canvas.width = 0;
    canvas.height = 0;
  }
}
