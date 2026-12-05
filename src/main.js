import './style.css';
import { ImageEngine } from './engine/image-engine.js';
import { checkAbort } from './engine/cancellation.js';
import { mountIcons } from './ui/icons.js';
import { OutputPanel } from './ui/output.js';
import { ExportSettings } from './ui/settings.js';
import { PhotoStage } from './ui/photo-stage.js';

class Workspace {
  constructor(root) {
    this.engine = new ImageEngine();
    this.stage = new PhotoStage(root, {
      open: (file) => this.open(() => file),
      sample: () => this.open(loadExample, true),
      adjust: () => this.settingsChanged(),
    });
    const form = this.form = root.querySelector('#export-form');
    this.output = new OutputPanel(form.querySelector('#output'));
    this.settings = new ExportSettings(form, () => {
      if (this.settings) this.settingsChanged();
    });
    this.settingsChanged();
    form.addEventListener('submit', (event) => {
      event.preventDefault();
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

  async open(selection, example = false) {
    const focused = document.activeElement;
    this.reset();
    this.fileRequest = new AbortController();
    const { signal } = this.fileRequest;
    this.stage.status('Opening image…');
    try {
      const file = await selection(signal);
      checkAbort(signal);
      const source = await this.engine.open(file, signal);
      if (signal.aborted) {
        source.close();
        return;
      }
      this.source = source;
      this.stage.setSource(source, example);
      if (document.activeElement === document.body ||
          focused === this.stage.find('choose') || focused === this.stage.find('sample')) {
        this.stage.find('replace').focus();
      }
      this.stage.status('');
      this.settings.setSource(source);
      this.settingsChanged();
    } catch (error) {
      if (!signal.aborted) this.stage.status(error.message, true);
    }
  }

  async prepare() {
    if (!this.source || this.output.button.disabled || this.output.button.hidden) return;
    const request = this.settings.request(this.stage.crop);
    if (!request) return;
    const moveFocus = document.activeElement === this.output.button;
    const { source } = this;
    const { preset } = this.settings;
    this.exportRequest = new AbortController();
    const { signal } = this.exportRequest;
    this.output.working();

    try {
      const output = await this.engine.export(source, request, signal);
      checkAbort(signal);
      this.output.done(output, source, request.format, preset, moveFocus);
    } catch (error) {
      if (!signal.aborted) this.output.fail(error);
    }
  }
}

async function loadExample(signal) {
  const name = 'sample-portrait.heic';
  const response = await fetch(new URL(name, document.baseURI), { signal });
  if (!response.ok) throw new Error('The example could not be loaded. Choose an image to continue.');
  return new File([await response.blob()], name);
}

mountIcons(document);
new Workspace(document.querySelector('#workspace'));
