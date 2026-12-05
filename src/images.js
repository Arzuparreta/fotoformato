import { encodePhoto } from './image-encoding.js';

export const GITHUB = {
  edge: 500,
  maxBytes: 999_999,
  settings: 'https://github.com/settings/profile',
  requirements: 'https://docs.github.com/en/account-and-profile/reference/profile-reference#profile-picture-requirements',
};

export const MAX_INPUT_BYTES = 50_000_000;
const MAX_CANVAS_EDGE = 4096;

async function identify(file) {
  const header = new Uint8Array(await file.slice(0, 128).arrayBuffer());
  const fourCC = (offset) => String.fromCharCode(...header.subarray(offset, offset + 4));

  if (header[0] === 255 && header[1] === 216 && header[2] === 255) return 'image/jpeg';
  if (fourCC(0) === '\x89PNG') return 'image/png';
  if (fourCC(0) === 'RIFF' && fourCC(8) === 'WEBP') return 'image/webp';
  if (fourCC(4) === 'ftyp') {
    const boxSize = new DataView(header.buffer).getUint32(0);
    const major = fourCC(8);
    const brands = [major];
    for (let offset = 16; offset + 4 <= Math.min(boxSize, header.length); offset += 4) {
      brands.push(fourCC(offset));
    }
    if (brands.some((brand) => /^he(ic|ix|vc|vx|im|is|vm|vs)$/.test(brand))) return 'image/heic';
    if (['mif1', 'msf1'].includes(major) && !brands.some((brand) => ['avif', 'avis'].includes(brand))) {
      return 'image/heic';
    }
  }
  throw new Error('Choose a HEIC, HEIF, JPG, PNG or WebP photo.');
}

async function nativeImage(file, mime) {
  const url = URL.createObjectURL(file.slice(0, file.size, mime));
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    return image;
  } finally {
    URL.revokeObjectURL(url);
  }
}

function runImageWorker(worker, input, failureMessage, signal, transfer = []) {
  return new Promise((resolve, reject) => {
    function stop() {
      signal.removeEventListener('abort', abort);
      worker.terminate();
    }

    function fail() {
      stop();
      reject(new Error(failureMessage));
    }

    function abort() {
      stop();
      reject(signal.reason);
    }

    worker.onmessage = ({ data: output }) => {
      if (!output) {
        fail();
        return;
      }
      stop();
      resolve(output);
    };
    worker.onerror = fail;
    signal.addEventListener('abort', abort, { once: true });
    try {
      worker.postMessage(input, transfer);
    } catch {
      fail();
    }
  });
}

export async function decodePhoto(file, signal) {
  if (file.size > MAX_INPUT_BYTES) throw new Error('Choose a photo of 50 MB or less.');

  const type = await identify(file);
  signal.throwIfAborted();

  let image;
  try {
    image = await nativeImage(file, type);
  } catch {
    signal.throwIfAborted();
    if (type !== 'image/heic') throw new Error('This photo could not be opened. Try another file.');
    const worker = new Worker(new URL('./heic-worker.js', import.meta.url), { type: 'module' });
    image = await runImageWorker(worker, file, 'This HEIC photo could not be opened. Try another photo.', signal);
  }
  return {
    image,
    type,
    width: image.naturalWidth ?? image.width,
    height: image.naturalHeight ?? image.height,
  };
}

export function cropArea(source, { x, y, zoom }) {
  const edge = Math.min(source.width, source.height) / zoom;
  return {
    x: (source.width - edge) * x,
    y: (source.height - edge) * y,
    width: edge,
    height: edge,
  };
}

export async function exportPhoto(source, { signal, edge = MAX_CANVAS_EDGE, ...options }) {
  const { image, width, height } = source;
  const settings = { edge, ...options };
  // Keep the repeated encodes for tight byte limits off the page's main thread.
  if (typeof globalThis.OffscreenCanvas?.prototype.convertToBlob === 'function') {
    const bitmap = await createImageBitmap(image);
    if (signal.aborted) {
      bitmap.close();
      signal.throwIfAborted();
    }
    const worker = new Worker(new URL('./image-export-worker.js', import.meta.url), { type: 'module' });
    const output = await runImageWorker(
      worker, { image: bitmap, width, height, settings }, 'The browser could not save this image.', signal, [bitmap],
    );
    if (output.error) throw new Error(output.error);
    if (!output.unsupported) return output;
  }

  return encodePhoto(document.createElement('canvas'), source, { ...settings, signal });
}
