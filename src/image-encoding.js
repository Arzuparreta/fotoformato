export function paint(canvas, image, area, type) {
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (type === 'image/jpeg') {
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(image, area.x, area.y, area.width, area.height, 0, 0, canvas.width, canvas.height);
}

async function encode(canvas, type, quality) {
  const blob = canvas.convertToBlob
    ? await canvas.convertToBlob({ type, quality })
    : await new Promise((resolve) => canvas.toBlob(resolve, type, quality));
  if (!blob?.size) throw new Error('The browser could not save this image.');
  return blob;
}

async function fitQuality(canvas, type, limit, highQuality, signal) {
  signal?.throwIfAborted();
  const full = await encode(canvas, type, highQuality);
  if (full.size <= limit || full.type === 'image/png') return full;

  let low = 0.45;
  let high = highQuality;
  let best = await encode(canvas, type, low);
  if (best.size > limit) return best;

  for (let attempt = 0; attempt < 6; attempt += 1) {
    signal?.throwIfAborted();
    const quality = (low + high) / 2;
    const candidate = await encode(canvas, type, quality);
    if (candidate.size <= limit) {
      best = candidate;
      low = quality;
    } else {
      high = quality;
    }
  }
  return best;
}

export async function encodePhoto(canvas, source, { area, type, limit = Infinity, edge, signal }) {
  const region = area ?? { x: 0, y: 0, width: source.width, height: source.height };
  let scale = Math.min(1, edge / Math.max(region.width, region.height));
  const pixelCount = (length) => Math.max(1, Math.min(Math.floor(length), Math.round(length * scale)));
  try {
    while (true) {
      signal?.throwIfAborted();
      canvas.width = pixelCount(region.width);
      canvas.height = pixelCount(region.height);
      paint(canvas, source.image, region, type);

      const blob = await fitQuality(canvas, type, limit, limit === Infinity ? 0.92 : 0.9, signal);
      signal?.throwIfAborted();
      if (blob.size <= limit) return { blob, width: canvas.width, height: canvas.height };
      if (canvas.width === 1 && canvas.height === 1) throw new Error('Try a higher file-size limit.');

      scale *= Math.max(0.5, Math.min(0.85, Math.sqrt(limit / blob.size)));
    }
  } finally {
    canvas.width = 0;
    canvas.height = 0;
  }
}
