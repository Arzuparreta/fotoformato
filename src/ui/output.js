import { formats } from '../engine/formats.js';
import { dimensions, formatSize, message } from './presentation.js';

export class OutputPanel {
  constructor(panel) {
    this.panel = panel;
    this.button = panel.querySelector('#prepare');
    this.buttonLabel = panel.querySelector('#prepare-label');
    this.link = panel.querySelector('#download');
    this.status = panel.querySelector('#export-status');
  }

  clear(hasSource) {
    if (this.link.hasAttribute('href')) URL.revokeObjectURL(this.link.href);
    this.link.removeAttribute('href');
    this.link.hidden = true;
    this.button.hidden = false;
    this.button.disabled = !hasSource;
    this.buttonLabel.textContent = 'Prepare photo';
    this.panel.classList.remove('ready', 'busy');
    message(this.status);
  }

  working() {
    this.button.disabled = true;
    this.buttonLabel.textContent = 'Preparing photo…';
    this.panel.classList.add('busy');
  }

  fail(error) {
    this.clear(true);
    message(this.status, error.message, true);
  }

  done(output, source, format, preset, moveFocus) {
    const { blob } = output;
    const base = source.file.name.replace(/\.[^.]*$/, '') || 'image';
    const suffix = preset.id === 'custom' ? '' : '-' + preset.id;
    this.link.href = URL.createObjectURL(blob);
    this.link.download = `${base}${suffix}.${formats[format].extensions[0]}`;
    message(this.status, `${formats[format].label} · ${formatSize(blob.size)} · ${dimensions(output)}`);
    this.panel.classList.remove('busy');
    this.panel.classList.add('ready');
    this.link.hidden = false;
    this.button.hidden = true;
    if (moveFocus && document.activeElement === document.body) this.link.focus();
  }
}
