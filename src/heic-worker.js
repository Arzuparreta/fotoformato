import { heicTo } from 'heic-to/csp';

self.addEventListener('message', async ({ data: file }) => {
  try {
    const bitmap = await heicTo({ blob: file, type: 'bitmap' });
    self.postMessage(bitmap, [bitmap]);
  } catch {
    self.postMessage(null);
  }
});
