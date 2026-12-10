import { formats } from '../engine/formats.js';
import { buildPrintSheet } from '../engine/print-sheet.js';
import { event } from '../telemetry.js';
import { translate } from '../i18n.js';
import { dimensions, formatSize, message } from './presentation.js';

export class OutputPanel {
  constructor(panel) {
    this.panel = panel;
    this.button = panel.querySelector('#prepare');
    this.buttonLabel = panel.querySelector('#prepare-label');
    this.action = this.buttonLabel.textContent;
    this.link = panel.querySelector('#download');
    this.linkLabel = panel.querySelector('#download-label');
    this.uploadSettings = panel.querySelector('#upload-settings');
    this.error = panel.querySelector('#export-error');
    this.result = panel.querySelector('#export-result');
    this.before = panel.querySelector('#result-before');
    this.after = panel.querySelector('#result-after');
    this.savings = panel.querySelector('#export-savings');
    this.status = panel.querySelector('#export-status');
    this.limitStatus = panel.querySelector('#export-limit');
    this.sheetButton = panel.querySelector('#print-sheet');
    this.shareButton = panel.querySelector('#share');
    this.link.addEventListener('click', () => {
      if (this.format) event('download_click', { format: this.format });
    });
    this.sheetButton?.addEventListener('click', () => this.downloadSheet());
    this.shareButton?.addEventListener('click', () => this.share());
  }

  // Web Share API with the exported file: AirDrop, Quick Share, «Guardar
  // imagen» or any app on the device. Only shown when the browser can share
  // this exact file type (ZIP usually cannot).
  offerShare(blob, name) {
    if (!this.shareButton) return;
    const file = new File([blob], name, { type: blob.type });
    let supported = false;
    try {
      supported = typeof navigator.share === 'function' && navigator.canShare?.({ files: [file] }) === true;
    } catch {
      supported = false;
    }
    this.shareFile = supported ? file : null;
    this.shareButton.hidden = !supported;
  }

  async share() {
    const file = this.shareFile;
    if (!file) return;
    try {
      await navigator.share({ files: [file] });
      event('share_click', { format: this.format });
    } catch (error) {
      if (error?.name !== 'AbortError' && this.shareFile === file) {
        this.error.textContent = 'No se pudo compartir. Usa «Descargar».';
      }
    }
  }

  clear(hasSource) {
    if (this.link.hasAttribute('href')) URL.revokeObjectURL(this.link.href);
    this.link.removeAttribute('href');
    this.link.hidden = true;
    if (this.uploadSettings) this.uploadSettings.hidden = true;
    if (this.sheetButton) this.sheetButton.hidden = true;
    if (this.shareButton) this.shareButton.hidden = true;
    this.shareFile = null;
    this.sheet = null;
    this.result.hidden = true;
    this.error.textContent = '';
    this.before.textContent = '';
    this.after.textContent = '';
    if (this.savings) {
      this.savings.hidden = true;
      this.savings.textContent = '';
    }
    this.button.hidden = false;
    this.button.disabled = !hasSource;
    this.buttonLabel.textContent = this.batchCount ? `Preparar ${this.batchCount} fotos` : this.action;
    this.linkLabel.textContent = 'Descargar foto';
    this.panel.classList.remove('ready', 'busy');
    message(this.status);
    this.limitStatus.hidden = true;
    this.limitStatus.textContent = '';
  }

  setBatch(count) {
    this.batchCount = count;
  }

  progress(done, total) {
    this.buttonLabel.textContent = `Procesando ${done} de ${total}…`;
  }

  // Several photos: one ZIP, or one PDF with a page per photo.
  doneBatch({ blob, kind, count, inputBytes, failed }, moveFocus) {
    this.format = kind;
    this.link.href = URL.createObjectURL(blob);
    this.link.download = `fotoformato-${count}-${kind === 'pdf' ? 'paginas.pdf' : 'fotos.zip'}`;
    this.offerShare(blob, this.link.download);
    this.linkLabel.textContent = kind === 'pdf' ? `Descargar PDF (${count} páginas)` : `Descargar ZIP (${count} fotos)`;
    this.error.textContent = failed.length
      ? `No se pudieron preparar ${failed.length}: ${failed.join(', ')}.` : '';
    this.before.textContent = formatSize(inputBytes);
    this.after.textContent = formatSize(blob.size);
    message(this.status, kind === 'pdf' ? `PDF · ${count} páginas` : `ZIP · ${count} fotos`);
    if (this.savings) {
      const pct = inputBytes > 0 ? Math.round((1 - blob.size / inputBytes) * 100) : 0;
      this.savings.textContent = pct >= 1 ? `−${pct}%` : '';
      this.savings.hidden = pct < 1;
    }
    this.result.hidden = false;
    this.panel.classList.remove('busy');
    this.panel.classList.add('ready');
    this.link.hidden = false;
    this.button.hidden = true;
    if (moveFocus && document.activeElement === document.body) this.link.focus();
  }

  working() {
    this.button.disabled = true;
    this.buttonLabel.textContent = 'Procesando…';
    this.error.textContent = '';
    this.panel.classList.add('busy');
  }

  async downloadSheet() {
    const sheet = this.sheet;
    if (!sheet) return;
    this.sheetButton.disabled = true;
    try {
      const { blob, count } = await buildPrintSheet(sheet.blob, sheet.size);
      if (this.sheet !== sheet) return;
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = sheet.name;
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(link.href), 30_000);
      event('print_sheet', { preset: sheet.preset, count });
    } catch (error) {
      this.error.textContent = error.message;
    } finally {
      this.sheetButton.disabled = false;
    }
  }

  fail(error) {
    this.clear(true);
    this.error.textContent = error.message;
  }

  done(output, source, { format, limit }, preset, moveFocus) {
    const { blob } = output;
    const base = source.file.name.replace(/\.[^.]*$/, '') || 'image';
    const suffix = preset.id === 'custom' ? '' : '-' + preset.id;
    this.format = format;
    this.link.href = URL.createObjectURL(blob);
    this.link.download = `${base}${suffix}.${formats[format].extensions[0]}`;
    this.offerShare(blob, this.link.download);
    this.error.textContent = '';
    this.before.textContent = formatSize(source.file.size);
    this.after.textContent = formatSize(blob.size);
    message(this.status, `${formats[format].label} · ${dimensions(output)}`);
    if (Number.isFinite(limit) && blob.size <= limit) {
      const confirmed = translate('Cumple el límite de peso', document.documentElement.lang);
      const smaller = output.width <= source.width && output.height <= source.height &&
        (output.width < source.width || output.height < source.height);
      this.limitStatus.textContent = smaller
        ? `${confirmed} · ${dimensions(source)} → ${dimensions(output)}`
        : confirmed;
      this.limitStatus.hidden = false;
    }
    if (this.savings) {
      const pct = source.file.size > 0 ? Math.round((1 - blob.size / source.file.size) * 100) : 0;
      this.savings.textContent = pct >= 1 ? `−${pct}%` : '';
      this.savings.hidden = pct < 1;
    }
    this.result.hidden = false;
    this.panel.classList.remove('busy');
    this.panel.classList.add('ready');
    this.link.hidden = false;
    if (this.uploadSettings) this.uploadSettings.hidden = false;
    if (this.sheetButton && preset.print) {
      this.sheet = { blob, size: preset.print, name: `${base}${suffix}-lamina-10x15.jpg`, preset: preset.id };
      this.sheetButton.hidden = false;
      this.sheetButton.disabled = false;
    }
    this.button.hidden = true;
    if (moveFocus && document.activeElement === document.body) this.link.focus();
  }
}
