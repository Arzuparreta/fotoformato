import './style.css';
import { ImageEngine } from './engine/image-engine.js';
import { formats } from './engine/formats.js';
import { checkAbort } from './engine/cancellation.js';
import { centeredCrop, fitZoom } from './engine/geometry.js';
import { event, exportFailReason, initWebVitals, sizeBand } from './telemetry.js';
import { translateLive } from './i18n.js';
import { mountIcons } from './ui/icons.js';
import { OutputPanel } from './ui/output.js';
import { ExportSettings } from './ui/settings.js';
import { PhotoStage } from './ui/photo-stage.js';

class Workspace {
  constructor(root) {
    this.engine = new ImageEngine();
    this.useWhiteBg = false;
    this.whiteBgSource = null;
    this.whiteBgRequest = null;
    this.stage = new PhotoStage(root, {
      open: (files, method) => this.openFiles(files, method),
      sample: () => this.open((signal) => loadExample(root.dataset.example, signal), true, 'sample'),
      adjust: () => this.settingsChanged(),
      whiteBg: (enabled) => this.toggleWhiteBg(enabled),
    });
    const form = this.form = root.querySelector('#export-form');
    this.output = new OutputPanel(form.querySelector('#output'));
    this.settings = new ExportSettings(form, () => {
      if (this.settings) this.settingsChanged();
    });
    this.settingsChanged();
    form.addEventListener('submit', (submitEvent) => {
      submitEvent.preventDefault();
      this.prepare();
    });
  }

  activeSource() {
    return this.useWhiteBg && this.whiteBgSource && this.settings.framing.guide === 'face' && !this.batch
      ? this.whiteBgSource
      : this.source;
  }

  settingsChanged() {
    this.exportRequest?.abort();
    const active = this.activeSource();
    if (this.source && this.stage.source !== active) {
      this.stage.setDisplaySource(active);
    }
    this.form.hidden = !this.source;
    this.output.clear(Boolean(this.source) && !this.whiteBgRequest);
    this.stage.render(this.settings.framing);
  }

  async toggleWhiteBg(enabled) {
    this.whiteBgRequest?.abort();
    this.whiteBgRequest = null;
    this.useWhiteBg = enabled;
    if (!enabled || !this.source) {
      this.stage.setWhiteBgState({ busy: false, status: '' });
      this.settingsChanged();
      return;
    }
    if (this.whiteBgSource) {
      this.stage.setWhiteBgState({ busy: false, status: '' });
      this.settingsChanged();
      return;
    }
    const controller = new AbortController();
    this.whiteBgRequest = controller;
    const source = this.source;
    this.stage.setWhiteBgState({ busy: true, status: 'Quitando fondo…' });
    this.settingsChanged();
    const started = performance.now();
    try {
      const { applyWhiteBackground } = await import('./engine/background.js');
      const processed = await applyWhiteBackground(source, controller.signal);
      if (controller.signal.aborted || this.source !== source) {
        processed.close();
        return;
      }
      this.whiteBgSource = processed;
      this.whiteBgRequest = null;
      event('white_bg_ok', { ms: Math.round(performance.now() - started) });
      this.stage.setWhiteBgState({ busy: false, status: '' });
      this.settingsChanged();
    } catch (error) {
      if (controller.signal.aborted) return;
      this.whiteBgRequest = null;
      this.useWhiteBg = false;
      const msg = error instanceof Error && error.message ? error.message : 'No se pudo quitar el fondo. Prueba con otra foto.';
      event('white_bg_fail', { reason: exportFailReason(msg) });
      this.stage.setWhiteBgState({ checked: false, busy: false, status: msg, error: true });
      this.settingsChanged();
    }
  }

  reset() {
    this.fileRequest?.abort();
    this.whiteBgRequest?.abort();
    this.whiteBgRequest = null;
    this.useWhiteBg = false;
    const previousWhiteBg = this.whiteBgSource;
    this.whiteBgSource = null;
    this.batch = null;
    this.settings.batch = false;
    this.stage.setBatch(0);
    this.output.setBatch(0);
    const previous = this.source;
    this.source = null;
    this.stage.setSource(null);
    this.stage.status('');
    this.settings.setSource(null);
    this.settingsChanged();
    previousWhiteBg?.close();
    previous?.close();
  }

  async openFiles(files, method) {
    if (files.length < 2) {
      await this.open(() => files[0], false, method);
      return;
    }
    const batch = files.slice(0, MAX_BATCH);
    await this.open(() => batch[0], false, method);
    if (this.source?.file !== batch[0]) return;
    this.batch = batch;
    this.settings.batch = true;
    this.settings.updateDetails();
    this.stage.setBatch(batch.length, files.length > MAX_BATCH);
    this.output.setBatch(batch.length);
    event('batch_selected', { count: countBand(batch.length) });
    this.settingsChanged();
  }

  async open(selection, example = false, method = 'picker') {
    const focused = document.activeElement;
    this.reset();
    this.fileRequest = new AbortController();
    const { signal } = this.fileRequest;
    this.stage.status('Abriendo foto…');
    try {
      const file = await selection(signal);
      checkAbort(signal);
      const source = await this.engine.open(file, signal);
      if (signal.aborted) {
        source.close();
        return;
      }
      this.source = source;
      event('file_selected', {
        format: source.format,
        size: sizeBand(source.file.size),
        method,
      });
      this.stage.setSource(source, example);
      if (document.activeElement === document.body ||
          focused === this.stage.find('choose') || focused === this.stage.find('sample')) {
        this.stage.find('replace').focus();
      }
      this.stage.status('');
      this.settings.setSource(source);
      this.settingsChanged();
    } catch (error) {
      if (!signal.aborted) {
        this.stage.status(error.message, true);
        event('file_fail', { reason: exportFailReason(error.message) });
      }
    }
  }

  async prepare() {
    if (!this.source || this.output.button.disabled || this.output.button.hidden) return;
    if (this.batch) {
      await this.prepareBatch();
      return;
    }
    const request = this.settings.request(this.stage.crop, this.stage.fill);
    if (!request) return;
    const moveFocus = document.activeElement === this.output.button;
    const source = this.activeSource();
    const { preset } = this.settings;
    this.exportRequest = new AbortController();
    const { signal } = this.exportRequest;
    this.output.working();
    const started = performance.now();

    try {
      const output = await this.engine.export(source, request, signal);
      checkAbort(signal);
      event('export_ok', {
        format: request.format,
        preset: preset.id,
        size: sizeBand(output.blob.size),
        limit: request.limit < Infinity,
        ms: Math.round(performance.now() - started),
        ...(request.page ? { page: request.page } : {}),
        ...(request.width ? { resize: true } : {}),
        ...(request.fill ? { fill: { blur: 'blur', '#ffffff': 'white', '#000000': 'black' }[request.fill] } : {}),
        ...(source === this.whiteBgSource ? { whiteBg: true } : {}),
      });
      this.output.done(output, source, request.format, preset, moveFocus);
    } catch (error) {
      if (!signal.aborted) {
        event('export_fail', { reason: exportFailReason(error.message) });
        this.output.fail(error);
      }
    }
  }
}

const MAX_BATCH = 30;
// Bytes reserved for the PDF structure when a weight limit covers several pages.
const PDF_OVERHEAD = (pages) => 1_024 + 512 * pages;

function countBand(count) {
  if (count <= 5) return '2-5';
  if (count <= 10) return '6-10';
  return '11+';
}

Workspace.prototype.prepareBatch = async function prepareBatch() {
  const reference = this.settings.request(this.stage.crop, this.stage.fill);
  if (!reference) return;
  const files = this.batch;
  const { preset } = this.settings;
  const asPdf = reference.format === 'pdf';
  const moveFocus = document.activeElement === this.output.button;
  this.exportRequest = new AbortController();
  const { signal } = this.exportRequest;
  this.output.working();
  const started = performance.now();
  // A weight limit on a multi-page PDF is for the whole file.
  const pageLimit = asPdf && reference.limit < Infinity
    ? Math.floor((reference.limit - PDF_OVERHEAD(files.length)) / files.length) : Infinity;
  const results = [];
  const failed = [];

  try {
    for (const [index, file] of files.entries()) {
      this.output.progress(index + 1, files.length);
      let source = this.source;
      try {
        if (index > 0) source = await this.engine.open(file, signal);
        const ratio = this.settings.framing.ratio;
        const crop = index === 0 ? this.stage.crop
          : { ...centeredCrop, zoom: this.stage.whole && ratio ? fitZoom(source, ratio) : 1 };
        const request = this.settings.request(crop, this.stage.fill, index === 0 ? undefined : source);
        if (asPdf) Object.assign(request, { format: 'jpeg', limit: pageLimit });
        delete request.page;
        const output = await this.engine.export(source, request, signal);
        const base = file.name.replace(/\.[^.]*$/, '') || 'imagen';
        const suffix = preset.id === 'custom' ? '' : '-' + preset.id;
        results.push({ ...output, name: `${base}${suffix}.${formats[request.format].extensions[0]}` });
      } catch (error) {
        checkAbort(signal);
        failed.push(file.name);
      } finally {
        if (index > 0 && source !== this.source) source?.close();
      }
    }
    checkAbort(signal);
    if (!results.length) throw new Error('No se pudo preparar ninguna de las fotos.');

    let blob;
    if (asPdf) {
      const { jpegsToPdf } = await import('./engine/pdf.js');
      const pages = await Promise.all(results.map(async ({ blob: jpeg, width, height }) => ({
        jpeg: new Uint8Array(await jpeg.arrayBuffer()), width, height,
      })));
      blob = new Blob([jpegsToPdf(pages, reference.page)], { type: 'application/pdf' });
    } else {
      const { zipFiles } = await import('./engine/zip.js');
      blob = await zipFiles(results.map(({ blob: photo, name }) => ({ blob: photo, name })));
    }
    checkAbort(signal);
    const kind = asPdf ? 'pdf' : 'zip';
    event('export_ok', {
      format: kind,
      preset: preset.id,
      size: sizeBand(blob.size),
      limit: reference.limit < Infinity,
      ms: Math.round(performance.now() - started),
      batch: countBand(results.length),
      ...(failed.length ? { failed: failed.length } : {}),
    });
    this.output.doneBatch({
      blob, kind, count: results.length, failed,
      inputBytes: files.reduce((total, file) => total + file.size, 0),
    }, moveFocus);
  } catch (error) {
    if (!signal.aborted) {
      event('export_fail', { reason: exportFailReason(error.message) });
      this.output.fail(error);
    }
  }
};

async function loadExample(url, signal) {
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error('No se pudo cargar el ejemplo. Elige una foto para continuar.');
  return new File([await response.blob()], 'sample-portrait.heic');
}

mountIcons(document);
const workspace = document.querySelector('#workspace');
// Localized pages (/pt/, /en/): the editor writes Spanish text; translate it as it appears.
if (document.documentElement.lang !== 'es') translateLive(workspace, document.documentElement.lang);
new Workspace(workspace);
initWebVitals();

if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}
