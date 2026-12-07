import { inputAccept } from '../engine/formats.js';
import { centeredCrop, cropArea, fitZoom } from '../engine/geometry.js';
import { paint } from '../engine/encoding.js';
import { dimensions, formatSize, message } from './presentation.js';

const clamp = (value) => Math.min(1, Math.max(0, value));

export class PhotoStage {
  constructor(root, { open, sample, adjust, whiteBg }) {
    this.root = root;
    this.adjust = adjust;
    this.crop = centeredCrop;
    this.batchCount = 0;
    for (const id of ['preview', 'file', 'zoom']) this[id] = this.find(id);
    this.emptyState = this.find('empty-state');
    this.quickLinks = this.find('quick-links');
    this.editorGrid = this.find('editor-grid');
    this.stagePhoto = this.find('stage-photo');
    this.stageCanvas = this.find('stage-canvas');
    this.x = this.find('crop-x');
    this.y = this.find('crop-y');
    this.wholeToggle = this.find('fit-whole');
    this.fillSelect = this.find('fill');
    this.whiteBgRow = this.find('white-bg-row');
    this.whiteBgToggle = this.find('white-bg');
    this.whiteBgStatus = this.find('white-bg-status');
    this.whiteBgToggle?.addEventListener('change', () => whiteBg?.(this.whiteBgToggle.checked));
    this.wholeToggle.checked = root.dataset.whole === 'true';
    this.fillSelect.hidden = !this.wholeToggle.checked;
    this.wholeToggle.addEventListener('change', () => {
      this.fillSelect.hidden = !this.wholeToggle.checked;
      this.applyWhole(true);
      this.adjust();
    });
    this.fillSelect.addEventListener('change', () => this.adjust());
    this.file.accept = inputAccept;
    this.file.addEventListener('change', () => {
      if (this.file.files.length) open([...this.file.files], 'picker');
      this.file.value = '';
    });
    this.find('choose').onclick = () => this.file.click();
    this.find('replace').onclick = () => this.file.click();
    this.find('sample').onclick = sample;
    this.emptyState.addEventListener('click', (event) => {
      if (event.target.closest('button, a')) return;
      this.file.click();
    });

    this.find('reset-crop').onclick = () => this.setCrop({ ...centeredCrop, zoom: this.minZoom });
    for (const control of [this.x, this.y, this.zoom]) {
      control.addEventListener('input', () => this.setCrop({
        x: this.x.valueAsNumber, y: this.y.valueAsNumber, zoom: this.zoom.valueAsNumber,
      }));
    }

    const isFileDrag = (event) => Array.from(event.dataTransfer.types).includes('Files');
    this.root.addEventListener('dragover', (event) => {
      if (!isFileDrag(event)) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = 'copy';
      this.root.classList.add('dragging');
    });
    this.root.addEventListener('dragleave', (event) => {
      if (!this.root.contains(event.relatedTarget)) this.root.classList.remove('dragging');
    });
    this.root.addEventListener('drop', (event) => {
      event.preventDefault();
      this.root.classList.remove('dragging');
      if (event.dataTransfer.files.length) open([...event.dataTransfer.files], 'drop');
    });
    document.addEventListener('dragover', (event) => {
      if (isFileDrag(event)) event.preventDefault();
    });
    document.addEventListener('drop', (event) => {
      if (isFileDrag(event)) event.preventDefault();
    });
    document.addEventListener('paste', (event) => {
      const file = Array.from(event.clipboardData?.files ?? []).find((item) => item.type.startsWith('image/'));
      if (!file) return;
      event.preventDefault();
      open([file], 'paste');
    });

    this.preview.addEventListener('pointerdown', (event) => this.startDrag(event));
    this.preview.addEventListener('pointermove', (event) => this.moveDrag(event));
    this.preview.addEventListener('lostpointercapture', () => {
      this.drag = null;
      this.preview.classList.remove('panning');
    });
  }

  find(id) {
    return this.root.querySelector('#' + id);
  }

  // "Foto completa": the frame can zoom out until it contains the whole photo.
  get whole() {
    return this.wholeToggle.checked;
  }

  get fill() {
    return this.whole ? this.fillSelect.value : undefined;
  }

  get minZoom() {
    return this.whole && this.source && this.framing?.ratio ? fitZoom(this.source, this.framing.ratio) : 1;
  }

  applyWhole(refit) {
    const minimum = this.minZoom;
    this.zoom.min = String(minimum);
    const zoom = refit ? minimum : Math.max(minimum, this.crop.zoom);
    if (zoom !== this.crop.zoom || refit) this.setCrop({ ...(refit ? centeredCrop : this.crop), zoom }, false);
  }

  paintStage(source) {
    const scale = Math.min(1, 720 / Math.max(source.width, source.height));
    this.stageCanvas.width = Math.max(1, Math.round(source.width * scale));
    this.stageCanvas.height = Math.max(1, Math.round(source.height * scale));
    paint(this.stageCanvas, source.image, { x: 0, y: 0, width: source.width, height: source.height });
  }

  setSource(source, example = false) {
    this.source = source;
    const hasSource = Boolean(source);
    this.setWhiteBgState({ checked: false, busy: false, status: '' });
    this.setCrop(centeredCrop, false);
    this.find('crop-controls').open = false;
    this.root.classList.toggle('has-source', hasSource);
    document.body.classList.toggle('has-source', hasSource);
    this.editorGrid.hidden = !hasSource;
    this.find('source').hidden = !hasSource;
    this.find('source').classList.toggle('example', example);
    const replaceButton = this.find('replace');
    replaceButton.textContent = example ? 'Usar mi foto' : 'Cambiar foto';
    replaceButton.classList.toggle('ff-btn-primary', example);
    replaceButton.classList.toggle('ff-btn-secondary', !example);
    this.emptyState.hidden = hasSource;
    if (this.quickLinks) this.quickLinks.hidden = hasSource;
    if (source) {
      const { name, size } = source.file;
      this.find('source-name').textContent = example ? 'Foto de ejemplo' : name;
      this.find('source-name').title = name;
      this.find('source-info').textContent = `${formatSize(size)} · ${dimensions(source)}`;
      this.paintStage(source);
    } else {
      this.preview.width = this.preview.height = 1;
      this.stageCanvas.width = this.stageCanvas.height = 1;
      this.stagePhoto.hidden = true;
      this.region = this.lastPaint = null;
      this.drag = null;
    }
  }

  setDisplaySource(source) {
    this.source = source;
    this.fitSource = source;
    this.lastPaint = null;
    if (!source) return;
    this.paintStage(source);
    if (this.framing?.ratio) this.draw();
  }

  setWhiteBgState({ checked, busy, status = '', error = false } = {}) {
    if (!this.whiteBgToggle) return;
    if (typeof checked === 'boolean') this.whiteBgToggle.checked = checked;
    this.whiteBgToggle.disabled = Boolean(busy);
    if (this.whiteBgStatus) message(this.whiteBgStatus, status, error);
  }

  setBatch(count, skipped) {
    this.batchCount = count;
    const note = this.find('batch-note');
    note.hidden = !count;
    note.textContent = count
      ? `${count} fotos seleccionadas. Los ajustes se aplican a todas; en las demás, el recorte se centra.` +
        (skipped ? ` Se usarán las ${count} primeras.` : '')
      : '';
    if (count) this.find('source-info').textContent += ` · 1 de ${count}`;
  }

  status(text, error) {
    const status = this.find('file-status');
    message(status, text, error);
    status.classList.toggle('ff-alert-error', Boolean(error && text));
  }

  setCrop(crop, notify = true) {
    this.crop = crop;
    this.x.value = crop.x;
    this.y.value = crop.y;
    this.zoom.value = crop.zoom;
    if (notify) this.adjust();
  }

  render(framing) {
    this.framing = framing;
    const hasCrop = Boolean(this.source && framing.ratio);
    const fitKey = hasCrop ? `${framing.ratio}` : '';
    if (fitKey !== this.fitKey || this.source !== this.fitSource) {
      this.fitKey = fitKey;
      this.fitSource = this.source;
      this.applyWhole(this.whole);
    }
    this.find('crop-preview').hidden = !hasCrop;
    this.stagePhoto.hidden = !this.source || hasCrop;
    if (this.whiteBgRow) {
      this.whiteBgRow.hidden = !(this.source && framing.guide === 'face' && !this.batchCount);
    }
    this.find('circle-guide').hidden = framing.guide !== 'circle';
    const faceGuide = this.find('face-guide');
    faceGuide.hidden = framing.guide !== 'face';
    if (framing.guide === 'face' && framing.ratio) {
      // Oval for the head: `face` of the photo height, about 0.74 as wide as tall.
      faceGuide.style.setProperty('--face-h', `${framing.face * 100}%`);
      faceGuide.style.setProperty('--face-w', `${(framing.face * 0.74 / framing.ratio) * 100}%`);
    }
    cancelAnimationFrame(this.frame);
    if (!hasCrop) return;
    this.frame = requestAnimationFrame(() => this.draw());
  }

  draw() {
    if (!this.source) return;
    const { image } = this.source;
    const { ratio, background } = this.framing;
    const area = cropArea(this.source, ratio, this.crop);
    this.region = area;
    // With "Foto completa" the frame can be larger than the photo (negative room):
    // panning then moves the photo inside the frame.
    this.x.disabled = Math.abs(this.source.width - area.width) < 0.01;
    this.y.disabled = Math.abs(this.source.height - area.height) < 0.01;
    const canPan = !this.x.disabled || !this.y.disabled;
    this.preview.classList.toggle('pannable', canPan);

    const fill = this.fill;
    const key = [area.x, area.y, area.width, area.height, background, fill].join();
    if (this.lastPaint?.image === image && this.lastPaint.key === key) return;
    const scale = Math.min(2, 680 / area.width, 560 / area.height);
    this.preview.width = Math.max(1, Math.round(area.width * scale));
    this.preview.height = Math.max(1, Math.round(area.height * scale));
    paint(this.preview, image, area, background, fill);
    this.lastPaint = { image, key };
  }

  startDrag(event) {
    if (!this.region || !this.framing.ratio || !event.isPrimary || event.button !== 0 ||
        (this.x.disabled && this.y.disabled)) return;
    this.drag = {
      x: event.clientX, y: event.clientY, crop: this.crop, area: this.region,
      frame: this.preview.getBoundingClientRect(),
    };
    this.preview.setPointerCapture(event.pointerId);
    this.preview.classList.add('panning');
  }

  moveDrag(event) {
    if (!event.isPrimary || !this.drag || !this.source || !this.framing.ratio) return;
    const { area, crop, frame } = this.drag;
    const offsetX = (event.clientX - this.drag.x) * area.width / frame.width;
    const offsetY = (event.clientY - this.drag.y) * area.height / frame.height;
    const roomX = this.source.width - area.width;
    const roomY = this.source.height - area.height;
    this.setCrop({
      x: Math.abs(roomX) > 0.01 ? clamp(crop.x - offsetX / roomX) : crop.x,
      y: Math.abs(roomY) > 0.01 ? clamp(crop.y - offsetY / roomY) : crop.y,
      zoom: crop.zoom,
    });
  }
}
