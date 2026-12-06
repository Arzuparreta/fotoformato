const textAt = (header, offset, length = 4) =>
  String.fromCharCode(...header.subarray(offset, offset + length));

function imageBrands(header) {
  if (textAt(header, 4) !== 'ftyp') return [];
  const size = new DataView(header.buffer, header.byteOffset, header.byteLength).getUint32(0);
  const extended = size === 1;
  const start = extended ? 16 : 8;
  const end = extended || size === 0 ? header.length : Math.min(size, header.length);
  if (start + 8 > end) return [];
  const brands = [textAt(header, start)];
  for (let offset = start + 8; offset + 4 <= end; offset += 4) {
    brands.push(textAt(header, offset));
  }
  return brands;
}

export const formats = {
  jpeg: {
    label: 'JPG', mime: 'image/jpeg', extensions: ['jpg', 'jpeg', 'jfif'],
    encoder: 'canvas', quality: true, background: '#fff',
    matches: (header) => header[0] === 255 && header[1] === 216 && header[2] === 255,
  },
  png: {
    label: 'PNG', mime: 'image/png', extensions: ['png', 'apng'],
    encoder: 'canvas', freeze: true,
    matches: (header) => textAt(header, 0) === '\x89PNG' && textAt(header, 4) === '\r\n\x1a\n',
  },
  webp: {
    label: 'WebP', mime: 'image/webp', extensions: ['webp'],
    decoder: 'webp', encoder: 'canvas', fallbackEncoder: 'webp', quality: true, freeze: true,
    matches: (header) => textAt(header, 0) === 'RIFF' && textAt(header, 8) === 'WEBP',
  },
  avif: {
    label: 'AVIF', mime: 'image/avif', extensions: ['avif'],
    decoder: 'avif', encoder: 'avif', quality: true, freeze: true,
    matches: (_, brands) => brands.some((brand) => brand === 'avif' || brand === 'avis'),
  },
  gif: {
    label: 'GIF', mime: 'image/gif', extensions: ['gif'],
    encoder: 'gif', freeze: true,
    matches: (header) => ['GIF87a', 'GIF89a'].includes(textAt(header, 0, 6)),
  },
  bmp: {
    label: 'BMP', mime: 'image/bmp', extensions: ['bmp'],
    encoder: 'bmp', background: '#fff',
    matches: (header) => textAt(header, 0, 2) === 'BM',
  },
  tiff: {
    label: 'TIFF', mime: 'image/tiff', extensions: ['tiff', 'tif'],
    decoder: 'tiff', encoder: 'tiff',
    matches: (header) => ['II*\0', 'MM\0*'].includes(textAt(header, 0)),
  },
  // Output only: a one-page PDF that wraps the JPG encoding (src/engine/pdf.js).
  pdf: {
    label: 'PDF', mime: 'application/pdf', extensions: ['pdf'],
    encoder: 'pdf', quality: true, background: '#fff', outputOnly: true,
    matches: () => false,
  },
  heic: {
    label: 'HEIC / HEIF', mime: 'image/heic', extensions: ['heic', 'heif', 'heics', 'heifs'],
    decoder: 'heic', freeze: true,
    matches: (_, brands) => brands.some((brand) => /^(he(ic|ix|vc|vx|im|is|vm|vs)|mif1|msf1)$/.test(brand)),
  },
};

export const outputFormats = Object.keys(formats).filter((id) => formats[id].encoder);
export const inputAccept = Object.values(formats).filter(({ outputOnly }) => !outputOnly).flatMap(({ extensions, mime }) =>
  [...extensions.map((extension) => '.' + extension), mime]).concat('image/heif').join(',');

export async function identify(file) {
  const header = new Uint8Array(await file.slice(0, 256).arrayBuffer());
  const brands = imageBrands(header);
  return Object.keys(formats).find((id) => formats[id].matches(header, brands));
}
