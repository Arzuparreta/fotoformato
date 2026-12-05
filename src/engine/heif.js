import createLibheif from 'libheif-js/libheif-wasm/libheif.js';
import wasmUrl from 'libheif-js/libheif-wasm/libheif.wasm?url';
import { assertImageSize } from './geometry.js';

export async function decodeHeif(file) {
  const response = await fetch(wasmUrl);
  if (!response.ok) throw new Error('No se pudo cargar el códec HEIF.');
  const libheif = await createLibheif({ wasmBinary: await response.arrayBuffer() });
  const decoder = new libheif.HeifDecoder();
  const images = decoder.decode(new Uint8Array(await file.arrayBuffer()));
  try {
    const image = images.find((entry) => entry.is_primary()) ?? images[0];
    if (!image) throw new Error('El archivo no contiene una imagen fija que se pueda abrir.');
    const width = image.get_width();
    const height = image.get_height();
    assertImageSize(width, height);
    const pixels = new ImageData(width, height);
    await new Promise((resolve, reject) => {
      image.display(pixels, (result) => {
        if (result) resolve();
        else reject(new Error('No se pudo abrir la imagen principal del archivo HEIF.'));
      });
    });
    return pixels;
  } finally {
    for (const image of images) image.free();
  }
}
