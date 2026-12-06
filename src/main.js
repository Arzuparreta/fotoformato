import './style.css';
import { ImageEngine } from './engine/image-engine.js';
import { checkAbort } from './engine/cancellation.js';
import { event, exportFailReason, initWebVitals, sizeBand } from './telemetry.js';
import { mountIcons } from './ui/icons.js';
import { OutputPanel } from './ui/output.js';
import { ExportSettings } from './ui/settings.js';
import { PhotoStage } from './ui/photo-stage.js';

class Workspace {
  constructor(root) {
    this.engine = new ImageEngine();
    this.stage = new PhotoStage(root, {
      open: (file, method) => this.open(() => file, false, method),
      sample: () => this.open((signal) => loadExample(root.dataset.example, signal), true, 'sample'),
      adjust: () => this.settingsChanged(),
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

  settingsChanged() {
    this.exportRequest?.abort();
    this.form.hidden = !this.source;
    this.output.clear(Boolean(this.source));
    this.stage.render(this.settings.framing);
  }

  reset() {
    this.fileRequest?.abort();
    const previous = this.source;
    this.source = null;
    this.stage.setSource(null);
    this.stage.status('');
    this.settings.setSource(null);
    this.settingsChanged();
    previous?.close();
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
    const request = this.settings.request(this.stage.crop, this.stage.fill);
    if (!request) return;
    const moveFocus = document.activeElement === this.output.button;
    const { source } = this;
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

async function loadExample(url, signal) {
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error('No se pudo cargar el ejemplo. Elige una foto para continuar.');
  return new File([await response.blob()], 'sample-portrait.heic');
}

mountIcons(document);
new Workspace(document.querySelector('#workspace'));
initWebVitals();
