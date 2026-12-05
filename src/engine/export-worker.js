import { encodePhoto } from './encoding.js';

self.onmessage = async ({ data: { image, width, height, settings } }) => {
  try {
    if (typeof OffscreenCanvas === 'undefined' || !OffscreenCanvas.prototype.convertToBlob) {
      self.postMessage({ unavailable: true });
      return;
    }
    const output = await encodePhoto(new OffscreenCanvas(1, 1), { image, width, height }, settings);
    self.postMessage({ output });
  } catch (error) {
    self.postMessage({ error: error instanceof Error ? error.message : 'The image codec could not finish exporting.' });
  } finally {
    image.close();
  }
};
