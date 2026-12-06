import { formats } from '../engine/formats.js';
import { event } from '../telemetry.js';
import { dimensions, formatSize, message } from './presentation.js';

export class OutputPanel {
  constructor(panel) {
    this.panel = panel;
    this.button = panel.querySelector('#prepare');
    this.buttonLabel = panel.querySelector('#prepare-label');
    this.action = this.buttonLabel.textContent;
    this.link = panel.querySelector('#download');
    this.uploadSettings = panel.querySelector('#upload-settings');
    this.status = panel.querySelector('#export-status');
    this.savings = panel.querySelector('#export-savings');
    this.link.addEventListener('click', () => {
      if (this.format) event('download_click', { format: this.format });
    });
  }

  clear(hasSource) {
    if (this.link.hasAttribute('href')) URL.revokeObjectURL(this.link.href);
    this.link.removeAttribute('href');
    this.link.hidden = true;
    if (this.uploadSettings) this.uploadSettings.hidden = true;
    if (this.savings) {
      this.savings.hidden = true;
      this.savings.textContent = '';
    }
    this.button.hidden = false;
    this.button.disabled = !hasSource;
    this.buttonLabel.textContent = this.action;
    this.panel.classList.remove('ready', 'busy');
    message(this.status);
  }

  working() {
    this.button.disabled = true;
    this.buttonLabel.textContent = 'Preparando foto…';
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
    this.format = format;
    this.link.href = URL.createObjectURL(blob);
    this.link.download = `${base}${suffix}.${formats[format].extensions[0]}`;
    message(this.status, `${formats[format].label} · ${formatSize(blob.size)} · ${dimensions(output)}`);
    if (this.savings) {
      const pct = source.file.size > 0 ? Math.round((1 - blob.size / source.file.size) * 100) : 0;
      this.savings.textContent = pct >= 1 ? `−${pct}%` : '';
      this.savings.hidden = pct < 1;
    }
    this.panel.classList.remove('busy');
    this.panel.classList.add('ready');
    this.link.hidden = false;
    if (this.uploadSettings) this.uploadSettings.hidden = false;
    this.button.hidden = true;
    if (moveFocus && document.activeElement === document.body) this.link.focus();
  }
}
