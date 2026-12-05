import { formats, outputFormats } from '../engine/formats.js';
import { MAX_EXPORT_EDGE } from '../engine/geometry.js';
import { cropRatios, presets } from '../presets.js';
import { icon } from './icons.js';
import { formatSize } from './presentation.js';

const formatCopy = {
  jpeg: ['Works almost anywhere', 'Transparent areas become white.'],
  png: ['Keeps transparency', 'Preserves sharp edges and transparent backgrounds.'],
  webp: ['Smaller files for the web', 'Keeps transparency.'],
  avif: ['Small files for newer browsers', 'It may take longer to save.'],
  gif: ['Limited colors', 'Saves a still image with up to 256 colors.'],
  bmp: ['Uncompressed', 'Transparent areas become white.'],
  tiff: ['Uncompressed', 'Keeps transparency.'],
};
const alphaFormats = ['png', 'webp', 'avif', 'gif', 'tiff'];

export class ExportSettings {
  constructor(form, onChange) {
    this.form = form;
    this.onChange = onChange;
    for (const id of ['format', 'ratio', 'edge', 'limit', 'quality']) {
      this[id] = form.querySelector('#' + id);
    }
    const group = form.querySelector('#presets');
    this.sizeChoices = Array.from(form.querySelectorAll('#size-choices button'));
    for (const button of this.sizeChoices) {
      button.addEventListener('click', () => {
        this.limit.value = this.limit.value === button.dataset.limit ? '' : button.dataset.limit;
        this.updateDetails();
        this.onChange();
      });
    }
    this.buttons = presets.map((preset) => {
      const label = document.createElement('label');
      label.className = 'preset';
      label.innerHTML = `<input type="radio" name="preset" value="${preset.id}">
        <span class="preset-surface"><span class="preset-icon" aria-hidden="true">${icon(preset.id)}</span>
        ${preset.name}</span>`;
      group.append(label);
      const radio = label.querySelector('input');
      radio.addEventListener('change', () => this.selectPreset(preset));
      return radio;
    });

    this.custom = { format: 'auto', ratio: 'original', edge: '', limit: '', quality: '90' };
    const legacyLimit = new URLSearchParams(location.search).get('size');
    if (/^\d+$/.test(legacyLimit) && Number(legacyLimit) >= 1 && Number(legacyLimit) <= 50000) {
      this.custom.limit = legacyLimit;
      form.querySelector('#size-action').open = true;
    }
    this.selectPreset(presets[0]);
    form.addEventListener('input', (event) => {
      if (event.target.name === 'preset') return;
      this.updateDetails();
      this.onChange();
    });
  }

  selectPreset(preset) {
    if (this.preset?.id === 'custom') {
      for (const name of Object.keys(this.custom)) this.custom[name] = this[name].value;
    }

    this.preset = preset;
    const custom = preset.id === 'custom';
    const currentFormat = this.format.value;
    this.allowed = preset.formats ?? outputFormats;
    this.format.textContent = '';
    this.format.add(new Option('Auto', 'auto'));
    for (const id of this.allowed) {
      this.format.add(new Option(`${formats[id].label} · ${formatCopy[id][0]}`, id));
    }
    this.format.value = custom ? this.custom.format : this.allowed.includes(currentFormat) ? currentFormat : 'auto';
    this.ratio.value = custom ? this.custom.ratio : 'square';
    this.ratio.disabled = !custom;
    this.edge.value = custom ? this.custom.edge : preset.edge;
    this.edge.min = preset.minEdge ?? 1;
    this.edge.max = preset.edge ?? MAX_EXPORT_EDGE;
    this.edge.placeholder = preset.edge ?? 'Auto';
    // Empty fields inherit preset limits. Smaller user limits still fit the same contract.
    this.limit.value = custom ? this.custom.limit : '';
    this.limit.max = preset.limit ? Math.floor(preset.limit / 1000) : 50000;
    this.limit.placeholder = preset.limit ? 'Profile limit' : 'No limit';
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
    const format = this.selectedFormat;
    this.format.options[0].text = `Recommended (${formats[this.autoFormat].label})`;
    this.form.querySelector('#format-summary').textContent = formats[format].label;
    this.form.querySelector('#size-summary').textContent = this.limit.valueAsNumber > 0
      ? formatSize(this.limit.valueAsNumber * 1000) : '';
    this.form.querySelector('#format-note').textContent = formatCopy[format][1];
    this.form.querySelector('#quality-field').hidden = !formats[format].quality;
    this.form.querySelector('#quality-value').value = `${this.quality.value}%`;
    const max = Number(this.limit.max);
    for (const button of this.sizeChoices) {
      if (button.id === 'half-size') {
        button.dataset.limit = String(Math.min(max, Math.floor((this.sourceBytes ?? 0) / 2000)));
      }
      const limit = Number(button.dataset.limit);
      button.hidden = limit > max;
      button.disabled = limit < 1 || limit > max;
      button.setAttribute('aria-pressed', String(!button.disabled && this.limit.value === button.dataset.limit));
    }
  }

  setSource(source) {
    this.sourceFormat = source?.format;
    this.sourceBytes = source?.file.size;
    this.updateDetails();
  }

  get autoFormat() {
    if (this.preset.id === 'custom') {
      if (this.limit.valueAsNumber && alphaFormats.includes(this.sourceFormat)) return 'webp';
      return this.allowed.includes(this.sourceFormat) ? this.sourceFormat : 'jpeg';
    }
    if (alphaFormats.includes(this.sourceFormat) && this.allowed.includes('png')) return 'png';
    return this.allowed[0];
  }

  get selectedFormat() {
    return this.format.value === 'auto' ? this.autoFormat : this.format.value;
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
      limit: this.limit.valueAsNumber * 1000 || this.preset.limit || Infinity,
      quality: this.quality.valueAsNumber / 100,
    };
  }
}
