import { checkAbort } from './cancellation.js';
import { PAGE_SIZES } from './pdf.js';
import { formats, identify } from './formats.js';
import { assertImageSize, MAX_EXPORT_EDGE, MAX_INPUT_BYTES } from './geometry.js';
import { encodePhoto, FILLS } from './encoding.js';

function runWorker(createWorker, input, signal, transfer = []) {
  return new Promise((resolve) => {
    checkAbort(signal);
    let worker;
    try {
      worker = createWorker();
    } catch {
      resolve({ unavailable: true });
      return;
    }

    function finish(result) {
      signal?.removeEventListener('abort', abort);
      worker.terminate();
      resolve(result);
    }
    function abort() {
      finish({ unavailable: true });
    }

    worker.onmessage = ({ data }) => finish(data);
    worker.onerror = (event) => {
      event.preventDefault();
      finish({ unavailable: true });
    };
    worker.onmessageerror = () => finish({ unavailable: true });
    signal?.addEventListener('abort', abort, { once: true });
    try {
      worker.postMessage(input, transfer);
    } catch {
      finish({ unavailable: true });
    }
  }).then((result) => {
    if (signal?.aborted) result.output?.close?.();
    checkAbort(signal);
    if (result.error) throw new Error(result.error);
    return result;
  });
}

function nativeImage(blob, signal) {
  const url = URL.createObjectURL(blob);
  const image = new Image();
  return new Promise((resolve, reject) => {
    function finish() {
      image.onload = null;
      image.onerror = null;
      signal?.removeEventListener('abort', abort);
    }
    function abort() {
      finish();
      image.removeAttribute('src');
      reject(new DOMException('Se ha cancelado la operación.', 'AbortError'));
    }

    image.onload = () => {
      finish();
      resolve(image);
    };
    image.onerror = () => {
      finish();
      reject(new Error('El navegador no pudo abrir la imagen.'));
    };
    signal?.addEventListener('abort', abort, { once: true });
    image.src = url;
  }).finally(() => URL.revokeObjectURL(url));
}

function pixelCanvas(pixels) {
  const canvas = document.createElement('canvas');
  canvas.width = pixels.width;
  canvas.height = pixels.height;
  canvas.getContext('2d').putImageData(pixels, 0, 0);
  return canvas;
}

async function decodeFallback(file, decoder, signal) {
  const result = await runWorker(
    () => new Worker(new URL('./codec-worker.js', import.meta.url), { type: 'module' }),
    { file, decoder }, signal,
  );
  let decoded = result.output;
  if (result.unavailable) {
    const { decoders } = await import('./codecs.js');
    checkAbort(signal);
    decoded = await decoders[decoder](file);
  }

  checkAbort(signal);
  assertImageSize(decoded.width, decoded.height);
  if (typeof createImageBitmap === 'function') {
    const bitmap = await createImageBitmap(decoded).catch(() => null);
    if (bitmap) return bitmap;
  }
  checkAbort(signal);
  return pixelCanvas(decoded);
}

function release(image) {
  if (image.close) image.close();
  if (image instanceof HTMLCanvasElement) image.width = image.height = 0;
}

const ALPHA_CAPABLE = new Set(['png', 'webp', 'avif', 'gif', 'tiff']);

// Real transparency, not just a format that could carry it: a PNG screenshot
// or photo without transparent pixels should export as JPG under a byte limit,
// because web forms accept JPG far more often than WebP.
function detectAlpha(image, width, height) {
  try {
    const scale = Math.min(1, 256 / Math.max(width, height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
    canvas.width = canvas.height = 0;
    for (let index = 3; index < data.length; index += 4) {
      if (data[index] < 255) return true;
    }
    return false;
  } catch {
    return true;
  }
}

export class ImageEngine {
  async open(file, signal) {
    if (file.size > MAX_INPUT_BYTES) throw new Error('Elige una imagen de hasta 50 MB.');
    const id = await identify(file);
    checkAbort(signal);
    if (!id) throw new Error('Elige una imagen JPG, PNG, WebP, AVIF, GIF, BMP, TIFF o HEIC / HEIF.');

    const format = formats[id];
    let image;
    try {
      image = await nativeImage(file.slice(0, file.size, format.mime), signal);
    } catch {
      checkAbort(signal);
      if (!format.decoder) throw new Error(`No se pudo abrir la imagen ${format.label}.`);
      try {
        image = await decodeFallback(file, format.decoder, signal);
      } catch (error) {
        checkAbort(signal);
        const detail = error instanceof Error ? error.message : 'Prueba con otra imagen.';
        throw new Error(`No se pudo abrir la imagen ${format.label}. ${detail}`);
      }
    }

    try {
      checkAbort(signal);
      assertImageSize(image.naturalWidth ?? image.width, image.naturalHeight ?? image.height);
      // Freeze animated formats once, so preview and export use the same frame.
      if (format.freeze && image instanceof HTMLImageElement && typeof createImageBitmap === 'function') {
        image = await createImageBitmap(image).catch(() => image);
      }
      checkAbort(signal);
    } catch (error) {
      release(image);
      throw error;
    }
    const width = image.naturalWidth ?? image.width;
    const height = image.naturalHeight ?? image.height;
    return {
      file, image, format: id, width, height,
      hasAlpha: ALPHA_CAPABLE.has(id) && detectAlpha(image, width, height),
      close: () => release(image),
    };
  }

  async export(source, request, signal) {
    const settings = { edge: MAX_EXPORT_EDGE, minEdge: 1, limit: Infinity, quality: 0.9, ...request };
    checkAbort(signal);
    if (!Object.prototype.hasOwnProperty.call(formats, settings.format) || !formats[settings.format].encoder) {
      throw new Error('Elige un formato de salida compatible.');
    }
    if (!Number.isInteger(settings.edge) || !Number.isInteger(settings.minEdge) ||
        settings.edge > MAX_EXPORT_EDGE || settings.minEdge < 1 || settings.minEdge > settings.edge) {
      throw new Error(`Elige dimensiones entre 1 y ${MAX_EXPORT_EDGE} píxeles.`);
    }
    const { width, height } = settings;
    if ((width !== undefined || height !== undefined) &&
        ![width, height].every((side) => Number.isInteger(side) && side >= 1 && side <= MAX_EXPORT_EDGE)) {
      throw new Error(`Elige un ancho y un alto entre 1 y ${MAX_EXPORT_EDGE} píxeles.`);
    }
    if (settings.fill !== undefined && !FILLS.includes(settings.fill)) {
      throw new Error('Elige un relleno válido para la foto completa.');
    }
    if (settings.page !== undefined && !Object.prototype.hasOwnProperty.call(PAGE_SIZES, settings.page)) {
      throw new Error('Elige un tamaño de página A4 o Carta.');
    }
    if (!(settings.limit > 0) || !(settings.quality >= 0.1 && settings.quality <= 1)) {
      throw new Error('Indica un límite de peso positivo y una calidad entre el 10 % y el 100 %.');
    }
    if (typeof OffscreenCanvas !== 'undefined' && OffscreenCanvas.prototype.convertToBlob &&
        typeof createImageBitmap === 'function') {
      const image = await createImageBitmap(source.image).catch(() => null);
      if (signal?.aborted) image?.close();
      checkAbort(signal);
      if (image) {
        try {
          const { width, height } = source;
          const result = await runWorker(
            () => new Worker(new URL('./export-worker.js', import.meta.url), { type: 'module' }),
            { image, width, height, settings }, signal, [image],
          );
          if (!result.unavailable) return result.output;
        } finally {
          image.close();
        }
      }
    }

    return encodePhoto(document.createElement('canvas'), source, settings, signal);
  }
}
