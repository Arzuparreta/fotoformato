import { encodePhoto } from './image-encoding.js';

self.addEventListener('message', async ({ data: { image, width, height, settings } }) => {
  try {
    if (typeof globalThis.OffscreenCanvas?.prototype.convertToBlob !== 'function') {
      self.postMessage({ unsupported: true });
      return;
    }
    const result = await encodePhoto(new OffscreenCanvas(1, 1), { image, width, height }, settings);
    self.postMessage(result);
  } catch (error) {
    self.postMessage({ error: error.message });
  } finally {
    image.close();
  }
});
