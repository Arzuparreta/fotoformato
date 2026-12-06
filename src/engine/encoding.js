import { checkAbort } from './cancellation.js';
import { formats } from './formats.js';
import { cropArea } from './geometry.js';
import { jpegToPdf } from './pdf.js';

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

async function encode(canvas, format, quality, page) {
  const { mime, encoder, fallbackEncoder } = format;
  if (encoder === 'pdf') {
    const jpeg = await encode(canvas, formats.jpeg, quality);
    const bytes = new Uint8Array(await jpeg.arrayBuffer());
    return new Blob([jpegToPdf(bytes, canvas.width, canvas.height, page)], { type: mime });
  }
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

// Below this quality JPEG/WebP blocks and banding become obvious. When a
// byte limit cannot be met at this quality, fewer pixels at a clean quality
// look better than a full-size image full of artifacts, so the encoder
// shrinks the photo first and only drops below the floor when the
// required dimensions leave no other option.
export const QUALITY_FLOOR = 0.6;
const SEARCH_STEPS = 5;

async function fitQuality(canvas, format, { limit, quality, floor, page, signal }) {
  checkAbort(signal);
  const full = await encode(canvas, format, quality, page);
  if (full.size <= limit || !format.quality || quality <= floor) return full;

  let low = floor;
  let high = quality;
  let best = await encode(canvas, format, low, page);
  if (best.size > limit) return best;

  for (let attempt = 0; attempt < SEARCH_STEPS; attempt += 1) {
    checkAbort(signal);
    const candidateQuality = (low + high) / 2;
    const candidate = await encode(canvas, format, candidateQuality, page);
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
  const { format, edge, minEdge, limit, quality, ratio, crop, page } = settings;
  const region = cropArea(source, ratio, crop);
  const longest = Math.max(region.width, region.height);
  const minimum = minEdge / longest;
  let scale = Math.max(minimum, Math.min(1, edge / longest));

  const floor = Math.min(quality, QUALITY_FLOOR);

  try {
    while (true) {
      checkAbort(signal);
      canvas.width = Math.max(1, Math.round(region.width * scale));
      canvas.height = Math.max(1, Math.round(region.height * scale));
      paint(canvas, source.image, region, formats[format].background);

      const smallest = scale === minimum || (canvas.width === 1 && canvas.height === 1);
      const blob = await fitQuality(canvas, formats[format], {
        limit, quality, floor: smallest ? 0.1 : floor, page, signal,
      });
      checkAbort(signal);
      if (blob.size <= limit) return { blob, width: canvas.width, height: canvas.height };
      if (smallest) {
        throw new Error('La imagen supera el peso máximo con las dimensiones requeridas. Aumenta el límite o cambia el formato.');
      }

      const reduction = Math.max(0.5, Math.min(0.9, 0.95 * Math.sqrt(limit / blob.size)));
      scale = Math.max(minimum, scale * reduction);
    }
  } finally {
    canvas.width = 0;
    canvas.height = 0;
  }
}
