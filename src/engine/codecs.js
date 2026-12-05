import { assertImageSize } from './geometry.js';

function encodeBmp({ data, width, height }) {
  const stride = Math.ceil(width * 3 / 4) * 4;
  const size = 54 + stride * height;
  const buffer = new ArrayBuffer(size);
  const pixels = new Uint8Array(buffer);
  const header = new DataView(buffer);
  header.setUint16(0, 0x4d42, true);
  header.setUint32(2, size, true);
  header.setUint32(10, 54, true);
  header.setUint32(14, 40, true);
  header.setInt32(18, width, true);
  header.setInt32(22, height, true);
  header.setUint16(26, 1, true);
  header.setUint16(28, 24, true);
  header.setUint32(34, stride * height, true);
  for (let y = 0; y < height; y += 1) {
    let output = 54 + (height - y - 1) * stride;
    for (let x = 0; x < width; x += 1) {
      const input = (y * width + x) * 4;
      pixels[output++] = data[input + 2];
      pixels[output++] = data[input + 1];
      pixels[output++] = data[input];
    }
  }
  return buffer;
}

async function encodeGif({ data, width, height }) {
  const { GIFEncoder, quantize, applyPalette } = await import('gifenc');
  const format = 'rgba4444';
  const palette = quantize(data, 256, { format, oneBitAlpha: true });
  const indices = applyPalette(data, palette, format);
  const transparentIndex = palette.findIndex((color) => color[3] === 0);
  // GIF can mark only one entry transparent.
  const transparent = transparentIndex >= 0;
  if (transparent) {
    for (let index = 0; index < indices.length; index += 1) {
      if (data[index * 4 + 3] <= 127) indices[index] = transparentIndex;
    }
  }
  const gif = GIFEncoder();
  gif.writeFrame(indices, width, height, { palette, transparent, transparentIndex, repeat: -1 });
  gif.finish();
  return gif.bytes();
}

async function decodeTiff(buffer) {
  const { default: tiff } = await import('utif');
  const pages = tiff.decode(buffer);
  const page = pages.find((directory) => directory.t256 && directory.t257);
  if (!page) throw new Error('El TIFF no contiene una imagen que se pueda abrir.');
  assertImageSize(page.t256[0], page.t257[0]);
  tiff.decodeImage(buffer, page, pages);
  if (!page.data) throw new Error('No se pudo leer la compresión de este TIFF.');
  return new ImageData(new Uint8ClampedArray(tiff.toRGBA8(page)), page.width, page.height);
}

export const encoders = {
  bmp: encodeBmp,
  gif: encodeGif,
  async tiff({ data, width, height }) {
    const { default: tiff } = await import('utif');
    // Canvas pixels have unassociated alpha. TIFF's ExtraSamples tag must agree.
    return tiff.encodeImage(data.buffer, width, height, { t338: [2] });
  },
  async avif(pixels, quality) {
    const { default: encode } = await import('@jsquash/avif/encode.js');
    return encode(pixels, { quality: Math.round(quality * 100), speed: 8 });
  },
  async webp(pixels, quality) {
    const { default: encode } = await import('@jsquash/webp/encode.js');
    return encode(pixels, { quality: quality * 100, method: 3 });
  },
};

export const decoders = {
  tiff: (file) => file.arrayBuffer().then(decodeTiff),
  async heic(file) {
    const { decodeHeif } = await import('./heif.js');
    return decodeHeif(file);
  },
  async avif(file) {
    const { default: decode } = await import('@jsquash/avif/decode.js');
    return decode(await file.arrayBuffer());
  },
  async webp(file) {
    const { default: decode } = await import('@jsquash/webp/decode.js');
    return decode(await file.arrayBuffer());
  },
};
