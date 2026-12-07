import { checkAbort } from './cancellation.js';

const MAX_SEGMENT_EDGE = 1024;
const SEGMENT_ERROR = 'No se pudo quitar el fondo. Prueba con otra foto.';

let segmenterPromise;

function resetSegmenter() {
  segmenterPromise = null;
}

async function getSegmenter() {
  if (!segmenterPromise) {
    segmenterPromise = (async () => {
      const { FilesetResolver, ImageSegmenter } = await import('@mediapipe/tasks-vision');
      const baseUrl = new URL('/mediapipe', location.href).href;
      const vision = await FilesetResolver.forVisionTasks(baseUrl);
      return ImageSegmenter.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: new URL('/models/selfie_segmenter.tflite', location.href).href,
          delegate: 'CPU',
        },
        runningMode: 'IMAGE',
        outputConfidenceMasks: true,
        outputCategoryMask: false,
      });
    })().catch((error) => {
      resetSegmenter();
      throw error;
    });
  }
  return segmenterPromise;
}

function smoothstep(edge0, edge1, value) {
  const t = Math.max(0, Math.min(1, (value - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function makeCanvas(width, height) {
  return Object.assign(document.createElement('canvas'), { width, height });
}

function clearCanvas(canvas) {
  if (canvas) canvas.width = canvas.height = 0;
}

/**
 * Replaces the background behind a portrait with solid white (#ffffff)
 * completely in-browser via MediaPipe Selfie Segmenter.
 */
export async function applyWhiteBackground(source, signal) {
  checkAbort(signal);
  let segmenter;
  try {
    segmenter = await getSegmenter();
  } catch (error) {
    if (error?.name === 'AbortError' || signal?.aborted) throw error;
    throw new Error(SEGMENT_ERROR);
  }
  checkAbort(signal);

  const scale = Math.min(1, MAX_SEGMENT_EDGE / Math.max(source.width, source.height));
  const workWidth = Math.max(1, Math.round(source.width * scale));
  const workHeight = Math.max(1, Math.round(source.height * scale));
  const workCanvas = makeCanvas(workWidth, workHeight);
  let maskCanvas;
  let fgCanvas;
  let result;

  try {
    const workCtx = workCanvas.getContext('2d');
    if (!workCtx) throw new Error(SEGMENT_ERROR);
    workCtx.imageSmoothingEnabled = true;
    workCtx.imageSmoothingQuality = 'high';
    workCtx.drawImage(source.image, 0, 0, workWidth, workHeight);

    result = segmenter.segment(workCanvas);
    checkAbort(signal);

    const masks = result?.confidenceMasks;
    if (!masks || !masks.length) throw new Error(SEGMENT_ERROR);
    const mask = masks.length > 1 ? masks[1] : masks[0];
    const confidence = mask.getAsFloat32Array();
    if (!confidence || confidence.length !== mask.width * mask.height) {
      throw new Error(SEGMENT_ERROR);
    }

    maskCanvas = makeCanvas(mask.width, mask.height);
    const maskCtx = maskCanvas.getContext('2d');
    if (!maskCtx) throw new Error(SEGMENT_ERROR);
    const maskImage = maskCtx.createImageData(mask.width, mask.height);
    const pixels = maskImage.data;
    for (let i = 0; i < confidence.length; i++) {
      const alpha = smoothstep(0.32, 0.72, confidence[i]);
      pixels[i * 4 + 3] = Math.round(alpha * 255);
    }
    maskCtx.putImageData(maskImage, 0, 0);

    fgCanvas = makeCanvas(source.width, source.height);
    const fgCtx = fgCanvas.getContext('2d');
    if (!fgCtx) throw new Error(SEGMENT_ERROR);
    fgCtx.drawImage(source.image, 0, 0, source.width, source.height);
    fgCtx.globalCompositeOperation = 'destination-in';
    fgCtx.imageSmoothingEnabled = true;
    fgCtx.imageSmoothingQuality = 'high';
    fgCtx.drawImage(maskCanvas, 0, 0, source.width, source.height);

    const outCanvas = makeCanvas(source.width, source.height);
    const outCtx = outCanvas.getContext('2d');
    if (!outCtx) {
      clearCanvas(outCanvas);
      throw new Error(SEGMENT_ERROR);
    }
    outCtx.fillStyle = '#ffffff';
    outCtx.fillRect(0, 0, source.width, source.height);
    outCtx.drawImage(fgCanvas, 0, 0);

    checkAbort(signal);
    return {
      ...source,
      image: outCanvas,
      close: () => clearCanvas(outCanvas),
    };
  } catch (error) {
    if (error?.name === 'AbortError' || signal?.aborted) throw error;
    throw new Error(SEGMENT_ERROR);
  } finally {
    result?.close();
    clearCanvas(workCanvas);
    clearCanvas(maskCanvas);
    clearCanvas(fgCanvas);
  }
}
