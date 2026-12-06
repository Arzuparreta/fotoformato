import { formats, outputFormats } from '../engine/formats.js';
import { MAX_EXPORT_EDGE } from '../engine/geometry.js';
import { cropRatios, presets } from '../presets.js';
import { event } from '../telemetry.js';
import { icon } from './icons.js';
import { formatSize } from './presentation.js';

const formatCopy = {
  jpeg: ['Amplia compatibilidad', 'Las zonas transparentes quedan blancas.'],
  png: ['Conserva la transparencia', 'Mantiene los bordes nítidos y los fondos transparentes.'],
  webp: ['Archivos más ligeros para la web', 'Conserva la transparencia.'],
  avif: ['Archivos ligeros para navegadores recientes', 'La exportación puede tardar un poco más.'],
  gif: ['Hasta 256 colores', 'Guarda una imagen fija.'],
  bmp: ['Sin compresión', 'Las zonas transparentes quedan blancas.'],
  tiff: ['Sin compresión', 'Conserva la transparencia.'],
};
const alphaFormats = ['png', 'webp', 'avif', 'gif', 'tiff'];
const bytesPerUnit = { KB: 1_000, MB: 1_000_000 };
const underMegabyte = bytesPerUnit.MB - 1;
const customFields = ['format', 'ratio', 'edge', 'limit', 'unit', 'quality'];

export class ExportSettings {
  constructor(form, onChange) {
    this.form = form;
    this.onChange = onChange;
    this.lockedFormat = form.dataset.format;
    for (const id of ['format', 'ratio', 'edge', 'limit', 'quality']) {
      this[id] = form.querySelector('#' + id);
    }
    this.unit = form.querySelector('#size-unit');
    this.halfButton = form.querySelector('#half-size');
    this.underMegabyteButton = form.querySelector('#under-megabyte');
    this.kbButtons = [...form.querySelectorAll('[data-limit-kb]')];
    for (const button of this.kbButtons) {
      const kb = Number(button.dataset.limitKb);
      button.addEventListener('click', () => {
        const selected = !this.strictMegabyte && this.limitBytes === kb * bytesPerUnit.KB;
        this.setLimit(selected ? '' : kb, 'KB');
      });
    }
    this.halfButton.addEventListener('click', () => {
      const selected = this.limitBytes === this.halfLimit;
      this.setLimit(selected ? '' : this.halfLimit / bytesPerUnit.KB, 'KB');
    });
    this.underMegabyteButton.addEventListener('click', () => {
      this.setLimit(this.strictMegabyte ? '' : 1, 'MB', !this.strictMegabyte);
    });

    const group = form.querySelector('#presets');
    this.buttons = presets.map((preset) => {
      const label = document.createElement('label');
      label.className = 'preset';
      label.innerHTML = `<input type="radio" name="preset" value="${preset.id}">
        <span class="preset-surface"><span class="preset-icon" aria-hidden="true">${icon(preset.id)}</span>
        ${preset.name}</span>`;
      group.append(label);
      const radio = label.querySelector('input');
      radio.addEventListener('change', () => {
        event('preset_selected', { preset: preset.id });
        this.selectPreset(preset);
      });
      return radio;
    });

    const initialLimit = form.dataset.limit || '';
    const initialUnit = form.dataset.unit === 'MB' ? 'MB' : 'KB';
    const initialStrictMb = form.dataset.strictMb === 'true';
    this.custom = {
      format: this.lockedFormat || 'auto',
      ratio: 'original',
      edge: '',
      limit: initialLimit,
      unit: initialUnit,
      strictMegabyte: initialStrictMb,
      quality: '90',
    };
    const legacyLimit = new URLSearchParams(location.search).get('size');
    if (/^\d+$/.test(legacyLimit) && Number(legacyLimit) >= 1 && Number(legacyLimit) <= 50000) {
      this.custom.limit = String(Number(legacyLimit));
      this.custom.unit = 'KB';
      this.custom.strictMegabyte = false;
      form.querySelector('#size-action').open = true;
    }
    this.selectPreset(presets.find(({ id }) => id === form.dataset.preset) ?? presets[0]);
    form.addEventListener('input', (event) => {
      if (event.target.name === 'preset') return;
      if (event.target === this.limit || event.target === this.unit) this.strictMegabyte = false;
      this.updateDetails();
      this.onChange();
    });
  }

  setLimit(value, unit, strictMegabyte = false) {
    this.limit.value = value;
    this.unit.value = unit;
    this.strictMegabyte = strictMegabyte;
    this.updateDetails();
    this.onChange();
  }

  selectPreset(preset) {
    if (this.preset?.id === 'custom') {
      for (const name of customFields) this.custom[name] = this[name].value;
      this.custom.strictMegabyte = this.strictMegabyte;
    }

    this.preset = preset;
    const custom = preset.id === 'custom';
    const currentFormat = this.format.value;
    this.allowed = this.lockedFormat ? [this.lockedFormat] : preset.formats ?? outputFormats;
    this.format.textContent = '';
    this.format.add(new Option('Automático', 'auto'));
    for (const id of this.allowed) {
      this.format.add(new Option(`${formats[id].label} · ${formatCopy[id][0]}`, id));
    }
    this.format.value = custom ? this.custom.format : this.allowed.includes(currentFormat) ? currentFormat : 'auto';
    this.format.disabled = Boolean(this.lockedFormat);
    this.ratio.value = custom ? this.custom.ratio : 'square';
    this.ratio.disabled = !custom;
    this.edge.value = custom ? this.custom.edge : preset.edge;
    this.edge.min = preset.minEdge ?? 1;
    this.edge.max = preset.edge ?? MAX_EXPORT_EDGE;
    this.edge.placeholder = preset.edge ?? 'Auto';
    // Empty fields inherit preset limits. Smaller user limits still fit the same contract.
    this.limit.value = custom ? this.custom.limit : '';
    this.unit.value = custom ? this.custom.unit : 'KB';
    this.strictMegabyte = custom && Boolean(this.custom.strictMegabyte);
    this.limit.placeholder = preset.limit ? 'Límite del perfil' : 'Sin límite';
    this.quality.value = this.custom.quality;
    this.buttons.find((radio) => radio.value === preset.id).checked = true;

    const note = this.form.querySelector('#preset-note');
    const link = this.form.querySelector('#preset-link');
    note.textContent = preset.notes ?? '';
    this.form.querySelector('.preset-help').hidden = !preset.notes;
    this.form.querySelector('#preset-summary').textContent = custom ? '' : preset.name;
    link.hidden = !preset.help;
    if (preset.help) link.href = preset.help;
    else link.removeAttribute('href');
    this.updateDetails();
    this.onChange();
  }

  updateDetails() {
    const bytes = bytesPerUnit[this.unit.value];
    this.limit.min = 1 / bytes;
    this.limit.step = 1 / bytes;
    this.limit.max = this.maximumLimit / bytes;

    const format = this.selectedFormat;
    this.format.options[0].text = `Recomendado (${formats[this.autoFormat].label})`;
    this.form.querySelector('#format-summary').textContent = formats[format].label;
    const limit = this.limitBytes || this.preset.limit;
    this.form.querySelector('#size-summary').textContent = limit === underMegabyte
      ? 'Menos de 1 MB' : limit ? formatSize(limit) : '';
    this.form.querySelector('#format-note').textContent = formatCopy[format][1];
    this.form.querySelector('#quality-field').hidden = !formats[format].quality;
    this.form.querySelector('#quality-value').value = `${this.quality.value}%`;
    const half = this.halfLimit;
    this.halfButton.disabled = half === 0;
    this.halfButton.setAttribute('aria-pressed', String(half > 0 && this.limitBytes === half));
    for (const button of this.kbButtons) {
      const kbBytes = Number(button.dataset.limitKb) * bytesPerUnit.KB;
      button.hidden = this.maximumLimit < kbBytes;
      button.setAttribute('aria-pressed', String(!this.strictMegabyte && this.limitBytes === kbBytes));
    }
    this.underMegabyteButton.hidden = this.maximumLimit <= underMegabyte;
    this.underMegabyteButton.setAttribute('aria-pressed', String(this.strictMegabyte));
  }

  setSource(source) {
    this.sourceFormat = source?.format;
    this.sourceBytes = source?.file.size;
    this.updateDetails();
  }

  get autoFormat() {
    if (this.lockedFormat) return this.lockedFormat;
    if (this.preset.id === 'custom') {
      if (this.limitBytes && alphaFormats.includes(this.sourceFormat)) return 'webp';
      return this.allowed.includes(this.sourceFormat) ? this.sourceFormat : 'jpeg';
    }
    if (alphaFormats.includes(this.sourceFormat) && this.allowed.includes('png')) return 'png';
    return this.allowed[0];
  }

  get selectedFormat() {
    if (this.lockedFormat) return this.lockedFormat;
    return this.format.value === 'auto' ? this.autoFormat : this.format.value;
  }

  get maximumLimit() {
    return this.preset.limit ?? 50_000_000;
  }

  get halfLimit() {
    return Math.floor(Math.min(this.maximumLimit, (this.sourceBytes ?? 0) / 2) / bytesPerUnit.KB) * bytesPerUnit.KB;
  }

  get limitBytes() {
    if (!this.limit.validity.valid || !this.limit.value) return 0;
    if (this.strictMegabyte) return underMegabyte;
    return Math.round(this.limit.valueAsNumber * bytesPerUnit[this.unit.value]);
  }

  get framing() {
    return {
      ratio: cropRatios[this.ratio.value],
      circle: this.preset.id !== 'custom',
      background: formats[this.selectedFormat].background,
    };
  }

  request(crop) {
    const invalid = this.form.querySelector('input:invalid');
    if (invalid) {
      const section = invalid.closest('details');
      if (section) section.open = true;
      invalid.reportValidity();
      return null;
    }

    return {
      format: this.selectedFormat,
      ratio: this.framing.ratio,
      crop,
      edge: this.edge.valueAsNumber || this.preset.edge || MAX_EXPORT_EDGE,
      minEdge: this.preset.minEdge ?? 1,
      limit: this.limitBytes || this.preset.limit || Infinity,
      quality: this.quality.valueAsNumber / 100,
    };
  }
}
