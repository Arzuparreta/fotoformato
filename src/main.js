import '@fontsource-variable/manrope';
import '@fontsource/instrument-serif/latin-400.css';
import '@fontsource/instrument-serif/latin-400-italic.css';
import './style.css';
import { cropArea, decodePhoto, exportPhoto, GITHUB } from './images.js';
import { paint } from './image-encoding.js';

const compress = document.body.dataset.tool === 'compress';
const editor = document.querySelector('#editor');

editor.innerHTML = `
  <div class="upload" id="drop-zone">
    <span class="upload-icon" aria-hidden="true">↑</span>
    <div class="upload-text">
      <strong id="file-name">Add your photo</strong>
      <span id="file-info">HEIC, HEIF, JPG, PNG or WebP · up to 50 MB</span>
    </div>
    <input id="photo-input" type="file" class="visually-hidden"
      accept=".heic,.heif,.jpg,.jpeg,.png,.webp,image/heic,image/heif,image/jpeg,image/png,image/webp"
      aria-label="Choose photo" aria-describedby="file-info">
    <label class="button button-primary choose-button" for="photo-input">Choose photo</label>
    <button class="text-button sample-button" id="sample-button" type="button">Try an example</button>
  </div>
  ${compress ? `
    <form class="size-form" id="size-form">
      <div>
        <label for="limit">Maximum file size</label>
        <div class="size-input"><input id="limit" type="number" min="1" max="50000" step="1"
          value="200" inputmode="numeric" required aria-describedby="size-unit"><span id="size-unit">KB</span></div>
      </div>
      <button class="button button-outline" id="compress-button" disabled>Compress</button>
    </form>
  ` : ''}
  <p class="status" id="status" role="status" hidden></p>
  <div class="result" id="result" hidden>
    <div><strong id="result-title"></strong><p id="result-info"></p></div>
    <a class="button button-primary" id="result-link" download>Download</a>
  </div>
  <details class="destination" id="destination" hidden>
    <summary>Prepare for GitHub <span aria-hidden="true"></span></summary>
    <div class="destination-content">
      <p>Frame a square profile photo. The export is up to 500 × 500 px and under 1 MB.</p>
      <div class="mobile-crop-slot"><p>GitHub crop preview with circle guide</p></div>
      <div class="crop-controls">
        <label>Zoom <input id="crop-zoom" type="range" min="1" max="3" step="0.05" value="1"></label>
        <label>Left to right <input id="crop-x" type="range" min="0" max="1" step="0.01" value="0.5"></label>
        <label>Top to bottom <input id="crop-y" type="range" min="0" max="1" step="0.01" value="0.5"></label>
      </div>
      <p class="status" id="crop-status" role="status" hidden></p>
      <div class="crop-download">
        <a class="button button-primary" id="crop-link" download hidden>Download GitHub photo</a>
        <p id="crop-info"></p>
        <p class="destination-links">
          <a href="${GITHUB.settings}" target="_blank" rel="noopener noreferrer">Open GitHub profile settings ↗</a>
          <a href="${GITHUB.requirements}" target="_blank" rel="noopener noreferrer">View requirements ↗</a>
        </p>
      </div>
    </div>
  </details>
`;

const panel = document.querySelector('#photo-panel');
const frame = panel.querySelector('.photo-frame');
const [exampleImage, exampleCrop] = frame.children;
const [captionTitle, captionInfo] = panel.querySelector('figcaption').children;
const preview = document.createElement('canvas');
preview.setAttribute('role', 'img');
preview.setAttribute('aria-label', 'Selected photo preview');
preview.hidden = true;
const cropPreview = document.createElement('div');
cropPreview.className = 'crop-preview';
cropPreview.hidden = true;
cropPreview.innerHTML = '<canvas width="360" height="360" role="img" aria-label="Preview of the GitHub profile crop"></canvas>';
frame.append(preview, cropPreview);
const cropCanvas = cropPreview.querySelector('canvas');
const mobileCropSlot = editor.querySelector('.mobile-crop-slot');
const mobileLayout = matchMedia('(max-width: 680px)');

function placeCropPreview() {
  if (mobileLayout.matches) mobileCropSlot.prepend(cropPreview);
  else frame.append(cropPreview);
}
mobileLayout.addEventListener('change', placeCropPreview);
placeCropPreview();

const byId = (id) => document.getElementById(id);
const input = byId('photo-input');
const status = byId('status');
const result = byId('result');
const resultLink = byId('result-link');
const sizeForm = byId('size-form');
const limitInput = byId('limit');
const compressButton = byId('compress-button');
const destination = byId('destination');
const cropLink = byId('crop-link');
const cropStatus = byId('crop-status');
const zoom = byId('crop-zoom');
const cropX = byId('crop-x');
const cropY = byId('crop-y');
const dropZone = byId('drop-zone');
const sampleButton = byId('sample-button');

let source;
let fileRequest;
let mainExport;
let profileExport;
let profileTimer;

const labels = {
  'image/heic': 'HEIC',
  'image/jpeg': 'JPG',
  'image/png': 'PNG',
  'image/webp': 'WebP',
};

const number = new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 });

function formatSize(bytes) {
  if (bytes < 1000) return `${bytes} B`;
  // Round down so a result just below a limit never appears to exceed it.
  if (bytes < 1_000_000) return `${number.format(Math.floor(bytes / 10) / 100)} KB`;
  return `${number.format(Math.floor(bytes / 10_000) / 100)} MB`;
}

function dimensions({ width, height }) {
  return `${width} × ${height} px`;
}

function message(element, value = '', { error = false, announceOnly = false } = {}) {
  element.textContent = value;
  element.classList.toggle('visually-hidden', !value || announceOnly);
  element.hidden = false;
  element.classList.toggle('error', error);
}

function clearDownload(link) {
  if (link.hasAttribute('href')) URL.revokeObjectURL(link.href);
  link.removeAttribute('href');
}

function setDownload(link, blob, suffix = '') {
  clearDownload(link);
  const base = source.file.name.replace(/\.[^.]*$/, '') || 'photo';
  link.href = URL.createObjectURL(blob);
  link.download = `${base}${suffix}.${labels[blob.type].toLowerCase()}`;
}

function updatePanel() {
  const hasCrop = Boolean(source && destination.open);
  panel.classList.toggle('has-crop', hasCrop);
  panel.classList.toggle('has-photo', Boolean(source));
  exampleImage.hidden = Boolean(source);
  exampleCrop.hidden = Boolean(source);
  preview.hidden = !source || hasCrop;
  cropPreview.hidden = !hasCrop;

  if (hasCrop) {
    captionTitle.textContent = 'GitHub crop preview';
    captionInfo.textContent = 'Circle guide';
  } else if (source) {
    captionTitle.textContent = 'Original photo';
    captionInfo.textContent = dimensions(source);
  } else {
    captionTitle.textContent = 'Example photo';
    captionInfo.textContent = 'Crop preview';
  }
}

function cancelProfileExport() {
  profileExport?.abort();
  clearTimeout(profileTimer);
  clearDownload(cropLink);
  cropLink.hidden = true;
  byId('crop-info').textContent = '';
  message(cropStatus);
}

function resetPhoto() {
  mainExport?.abort();
  cancelProfileExport();
  preview.width = 0;
  preview.height = 0;
  source?.image.close?.();
  source = undefined;
  clearDownload(resultLink);
  result.hidden = true;
  destination.hidden = true;
  destination.open = false;
  zoom.value = 1;
  cropX.value = 0.5;
  cropY.value = 0.5;
  if (compressButton) compressButton.disabled = true;
  byId('file-name').textContent = 'Add your photo';
  byId('file-info').textContent = 'HEIC, HEIF, JPG, PNG or WebP · up to 50 MB';
  updatePanel();
}

function setOriginalPreview() {
  const scale = Math.min(1, 900 / Math.max(source.width, source.height));
  preview.width = Math.max(1, Math.round(source.width * scale));
  preview.height = Math.max(1, Math.round(source.height * scale));
  paint(preview, source.image, { x: 0, y: 0, width: source.width, height: source.height }, source.type);
}

async function selectPhoto(selection) {
  fileRequest?.abort();
  fileRequest = new AbortController();
  const { signal } = fileRequest;
  resetPhoto();
  message(status, 'Opening photo…');

  try {
    const file = await selection(signal);
    signal.throwIfAborted();

    const decoded = await decodePhoto(file, signal);
    if (signal.aborted) {
      decoded.image.close?.();
      return;
    }
    source = { ...decoded, file };
    byId('file-name').textContent = file.name;
    byId('file-info').textContent = `${labels[source.type]} · ${dimensions(source)} · ${formatSize(file.size)}`;
    destination.hidden = false;
    setOriginalPreview();
    updatePanel();

    if (compressButton) compressButton.disabled = false;
    if (sizeForm && !sizeForm.checkValidity()) {
      message(status, 'Enter a file-size limit from 1 to 50,000 KB.', { error: true });
      limitInput.reportValidity();
      return;
    }
    await makeMainExport();
  } catch (error) {
    if (!signal.aborted) {
      resetPhoto();
      message(status, error.message, { error: true });
    }
  }
}

async function makeMainExport() {
  if (!source) return;
  mainExport?.abort();
  mainExport = new AbortController();
  const { signal } = mainExport;
  clearDownload(resultLink);
  result.hidden = true;
  message(status, compress ? 'Compressing photo…' : 'Converting to JPG…');

  try {
    const limit = compress ? Number(limitInput.value) * 1000 : Infinity;
    const type = compress && ['image/png', 'image/webp'].includes(source.type) ? 'image/webp' : 'image/jpeg';
    let output = await exportPhoto(source, { type, limit, signal });
    signal.throwIfAborted();

    const originalFits = compress && source.type !== 'image/heic' && source.file.size <= limit;
    const keptOriginal = originalFits && output.blob.size >= source.file.size;
    if (keptOriginal) {
      output = { ...source, blob: source.file.slice(0, source.file.size, source.type) };
    }
    setDownload(resultLink, output.blob, compress && !keptOriginal ? '-compressed' : '');
    byId('result-title').textContent = keptOriginal ? 'Original fits your limit' : `${labels[output.blob.type]} ready`;
    const size = output.blob.size === source.file.size
      ? formatSize(output.blob.size)
      : `${formatSize(source.file.size)} → ${formatSize(output.blob.size)}`;
    byId('result-info').textContent = `${size} · ${dimensions(output)}`;
    resultLink.textContent = `Download ${labels[output.blob.type]}`;
    result.hidden = false;
    message(status, `${byId('result-title').textContent}. ${byId('result-info').textContent}.`, { announceOnly: true });
  } catch (error) {
    if (!signal.aborted) message(status, error.message, { error: true });
  }
}

function updateCrop() {
  cancelProfileExport();
  updatePanel();
  if (!destination.open || !source) return;

  const area = cropArea(source, { x: Number(cropX.value), y: Number(cropY.value), zoom: Number(zoom.value) });
  const type = ['image/png', 'image/webp'].includes(source.type) ? 'image/png' : 'image/jpeg';
  cropX.disabled = Math.abs(source.width - area.width) < 0.01;
  cropY.disabled = Math.abs(source.height - area.height) < 0.01;
  paint(cropCanvas, source.image, area, type);
  message(cropStatus, 'Preparing your GitHub photo…');

  profileExport = new AbortController();
  const { signal } = profileExport;
  profileTimer = setTimeout(async () => {
    try {
      const output = await exportPhoto(source, { area, type, edge: GITHUB.edge, limit: GITHUB.maxBytes, signal });
      signal.throwIfAborted();
      setDownload(cropLink, output.blob, '-github');
      byId('crop-info').textContent = `${labels[output.blob.type]} · ${dimensions(output)} · ${formatSize(output.blob.size)}`;
      cropLink.hidden = false;
      message(cropStatus, 'GitHub photo ready.', { announceOnly: true });
    } catch (error) {
      if (!signal.aborted) message(cropStatus, error.message, { error: true });
    }
  }, 140);
}

function useFile(file) {
  if (file) selectPhoto(() => file);
}

input.addEventListener('change', () => {
  useFile(input.files[0]);
  input.value = '';
});

sampleButton.addEventListener('click', () => {
  selectPhoto(async (signal) => {
    const name = compress ? 'sample-portrait.jpg' : 'sample-portrait.heic';
    const response = await fetch(`/${name}`, { signal });
    if (!response.ok) throw new Error('The example photo could not be loaded. Choose a photo to try the tool.');
    return new File([await response.blob()], name);
  });
});

dropZone.addEventListener('dragover', (event) => {
  if (!event.dataTransfer.types.includes('Files')) return;
  event.preventDefault();
  event.dataTransfer.dropEffect = 'copy';
  dropZone.classList.add('dragging');
});
dropZone.addEventListener('dragleave', (event) => {
  if (!dropZone.contains(event.relatedTarget)) dropZone.classList.remove('dragging');
});
dropZone.addEventListener('drop', (event) => {
  event.preventDefault();
  dropZone.classList.remove('dragging');
  useFile(event.dataTransfer.files[0]);
});

sizeForm?.addEventListener('submit', (event) => {
  event.preventDefault();
  makeMainExport();
});
destination.addEventListener('toggle', updateCrop);
for (const control of [zoom, cropX, cropY]) control.addEventListener('input', updateCrop);
