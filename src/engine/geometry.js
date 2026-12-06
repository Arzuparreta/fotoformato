export const MAX_INPUT_BYTES = 50_000_000;
export const MAX_INPUT_PIXELS = 64_000_000;
export const MAX_EXPORT_EDGE = 4096;

export function assertImageSize(width, height) {
  if (width < 1 || height < 1 || !Number.isInteger(width) || !Number.isInteger(height)) {
    throw new Error('Las dimensiones de la imagen no son válidas.');
  }
  if (width * height > MAX_INPUT_PIXELS) throw new Error('Elige una imagen de hasta 64 megapíxeles.');
}

export const centeredCrop = Object.freeze({ x: 0.5, y: 0.5, zoom: 1 });

// Zoom at which the crop frame contains the whole photo. Below 1 the frame is
// larger than the photo and the empty space is filled (see `paint`).
export function fitZoom(source, ratio) {
  if (!ratio) return 1;
  const side = source.height * ratio;
  return Math.min(source.width, side) / Math.max(source.width, side);
}

export function cropArea(source, ratio, { x, y, zoom } = centeredCrop) {
  if (!ratio) return { x: 0, y: 0, width: source.width, height: source.height };

  const width = Math.min(source.width, source.height * ratio) / zoom;
  const height = width / ratio;
  return { x: (source.width - width) * x, y: (source.height - height) * y, width, height };
}
