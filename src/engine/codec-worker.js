import { decoders } from './codecs.js';

self.onmessage = async ({ data: { file, decoder } }) => {
  try {
    const output = await decoders[decoder](file);
    self.postMessage({ output }, [output.data.buffer]);
  } catch (error) {
    self.postMessage({ error: error instanceof Error ? error.message : 'The image codec could not finish decoding.' });
  }
};
