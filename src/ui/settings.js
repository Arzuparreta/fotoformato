import { formats, outputFormats } from '../engine/formats.js';
import { MAX_EXPORT_EDGE } from '../engine/geometry.js';
import { cropRatios, presets } from '../presets.js';
import { event } from '../telemetry.js';
import { icon } from './icons.js';
import { formatSize } from './presentation.js';

const primaryFormatIds = ['jpeg', 'png', 'webp'];
const alphaFormats = ['png', 'webp', 'avif', 'gif', 'tiff'];
const bytesPerUnit = { KB: 1_000, MB: 1_000_000 };
const underMegabyte = bytesPerUnit.MB - 1;

function describeFormat(id, hasAlpha) {
  switch (id) {
    case 'jpeg':
      return hasAlpha
        ? 'El formato más compatible; el fondo transparente queda blanco.'
        : 'El formato más ligero y compatible para fotos.';
    case 'png':
      return 'Mantiene la máxima nitidez y el fondo transparente.';
    case 'webp':
      return 'Muy ligero para webs; conserva el fondo transparente.';
    case 'avif':
      return 'Muy ligero en navegadores actuales; puede tardar un poco más.';
    case 'gif':
      return 'Imagen fija de hasta 256 colores.';
    case 'bmp':
      return hasAlpha
        ? 'Sin compresión; el fondo transparente queda blanco.'
        : 'Archivo sin compresión.';
    case 'tiff':
      return 'Sin compresión; conserva la transparencia.';
    default:
      return '';
  }
}

export class ExportSettings {
  constructor(form, onChange) {
    this.form = form;
    this.onChange = onChange;
    this.lockedFormat = form.dataset.format;
    this.extraFormatsOpen = false;
    for (const id of ['ratio', 'edge', 'limit', 'quality']) {
      this[id] = form.querySelector('#' + id);
    }
    this.unit = form.querySelector('#size-unit');
    this.halfButton = form.querySelector('#half-size');
    this.underMegabyteButton = form.querySelector('#under-megabyte');
    this.clearLimitButton = form.querySelector('#clear-limit');
    this.kbButtons = [...form.querySelectorAll('[data-limit-kb]')];
    this.formatPicker = form.querySelector('#format-picker');
    this.formatPrimary = form.querySelector('#format-primary');
    this.formatExtra = form.querySelector('#format-extra');
    this.presetBanner = form.querySelector('#preset-banner');
    this.presetBannerIcon = form.querySelector('#preset-banner-icon');
    this.presetBannerName = form.querySelector('#preset-banner-name');
    this.presetBannerNote = form.querySelector('#preset-banner-note');
    this.presetBannerLink = form.querySelector('#preset-banner-link');
    this.clearPresetButton = form.querySelector('#clear-preset');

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
    this.clearLimitButton.addEventListener('click', () => {
      this.setLimit('', 'KB');
    });
    this.clearPresetButton.addEventListener('click', () => {
      event('preset_selected', { preset: 'custom' });
      this.selectPreset(presets[0]);
    });

    const handleFormatClick = (clickEvent) => {
      const moreToggle = clickEvent.target.closest('[data-format-more]');
      if (moreToggle) {
        this.extraFormatsOpen = !this.extraFormatsOpen;
        this.renderFormatPicker();
        return;
      }
      const button = clickEvent.target.closest('[data-format]');
      if (!button || this.lockedFormat) return;
      this.formatChoice = button.dataset.format;
      this.updateDetails();
      this.onChange();
    };
    this.formatPrimary.addEventListener('click', handleFormatClick);
    this.formatExtra.addEventListener('click', handleFormatClick);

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
    this.formatChoice = this.custom.format;
    const legacyLimit = new URLSearchParams(location.search).get('size');
    if (/^\d+$/.test(legacyLimit) && Number(legacyLimit) >= 1 && Number(legacyLimit) <= 50000) {
      this.custom.limit = String(Number(legacyLimit));
      this.custom.unit = 'KB';
      this.custom.strictMegabyte = false;
    }
    this.selectPreset(presets.find(({ id }) => id === form.dataset.preset) ?? presets[0]);
    form.addEventListener('input', (inputEvent) => {
      if (inputEvent.target.name === 'preset') return;
      if (inputEvent.target === this.limit || inputEvent.target === this.unit) this.strictMegabyte = false;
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
      this.custom.format = this.formatChoice;
      this.custom.ratio = this.ratio.value;
      this.custom.edge = this.edge.value;
      this.custom.limit = this.limit.value;
      this.custom.unit = this.unit.value;
      this.custom.quality = this.quality.value;
      this.custom.strictMegabyte = this.strictMegabyte;
    }

    this.preset = preset;
    const custom = preset.id === 'custom';
    const currentFormat = this.formatChoice;
    this.allowed = this.lockedFormat ? [this.lockedFormat] : preset.formats ?? outputFormats;
    this.formatChoice = custom
      ? this.custom.format
      : this.allowed.includes(currentFormat) ? currentFormat : 'auto';
    if (this.allowed.length === 1) this.formatChoice = this.allowed[0];

    this.ratio.value = custom ? this.custom.ratio : 'square';
    this.ratio.disabled = !custom;
    this.edge.value = custom ? this.custom.edge : preset.edge;
    this.edge.min = preset.minEdge ?? 1;
    this.edge.max = preset.edge ?? MAX_EXPORT_EDGE;
    this.edge.placeholder = preset.edge ?? 'Original';
    // Empty fields inherit preset limits. Smaller user limits still fit the same contract.
    this.limit.value = custom ? this.custom.limit : '';
    this.unit.value = custom ? this.custom.unit : 'KB';
    this.strictMegabyte = custom && Boolean(this.custom.strictMegabyte);
    this.limit.placeholder = preset.limit ? `Máx. ${formatSize(preset.limit)}` : 'Otro peso (ej. 250)';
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

    this.presetBanner.hidden = custom;
    if (!custom) {
      this.presetBannerIcon.innerHTML = icon(preset.id);
      this.presetBannerName.textContent = preset.name;
      this.presetBannerNote.textContent = preset.notes ?? '';
      this.presetBannerLink.hidden = !preset.help;
      if (preset.help) this.presetBannerLink.href = preset.help;
      else this.presetBannerLink.removeAttribute('href');
      this.clearPresetButton.hidden = Boolean(this.form.dataset.preset);
    }

    this.updateDetails();
    this.onChange();
  }

  renderFormatPicker() {
    if (this.lockedFormat) {
      this.formatPicker.hidden = true;
      return;
    }
    this.formatPicker.hidden = false;
    const splitExtras = this.allowed.length > 4;
    const primaryIds = splitExtras
      ? this.allowed.filter((id) => primaryFormatIds.includes(id))
      : this.allowed;
    const extraIds = splitExtras
      ? this.allowed.filter((id) => !primaryFormatIds.includes(id))
      : [];

    const primaryButtons = [];
    if (this.allowed.length > 1) {
      primaryButtons.push(
        `<button type="button" class="ff-segment" data-format="auto" aria-pressed="${this.formatChoice === 'auto'}">Auto</button>`,
      );
    }
    for (const id of primaryIds) {
      const active = this.formatChoice === id;
      primaryButtons.push(
        `<button type="button" class="ff-segment" data-format="${id}" aria-pressed="${active}">${formats[id].label}</button>`,
      );
    }
    const extraActive = extraIds.includes(this.formatChoice);
    const extraOpen = this.extraFormatsOpen || extraActive;
    if (extraIds.length > 0) {
      primaryButtons.push(
        `<button type="button" class="ff-segment" data-format-more aria-expanded="${extraOpen}">${extraOpen ? 'Otros ▴' : 'Otros ▾'}</button>`,
      );
    }
    this.formatPrimary.innerHTML = primaryButtons.join('');

    this.formatExtra.hidden = !(extraIds.length > 0 && extraOpen);
    this.formatExtra.innerHTML = extraIds
      .map((id) => `<button type="button" class="ff-chip" data-format="${id}" aria-pressed="${this.formatChoice === id}">${formats[id].label}</button>`)
      .join('');
  }

  updateDetails() {
    const bytes = bytesPerUnit[this.unit.value];
    this.limit.min = 1 / bytes;
    this.limit.step = 1 / bytes;
    this.limit.max = this.maximumLimit / bytes;

    this.renderFormatPicker();

    const format = this.selectedFormat;
    const hasAlpha = alphaFormats.includes(this.sourceFormat);
    this.form.querySelector('#format-summary').textContent = formats[format].label;
    const baseNote = this.lockedFormat
      ? 'Convierte tu foto a JPG compatible con cualquier web.'
      : describeFormat(format, hasAlpha);
    const autoPrefix = !this.lockedFormat && this.formatChoice === 'auto' && this.allowed.length > 1
      ? 'Automático · '
      : '';
    this.form.querySelector('#format-note').textContent = `${autoPrefix}${baseNote}`;

    const limit = this.limitBytes || this.preset.limit;
    this.form.querySelector('#size-summary').textContent = limit === underMegabyte
      ? 'Menos de 1 MB' : limit ? formatSize(limit) : 'Sin límite';
    this.clearLimitButton.hidden = !this.limit.value;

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

    const moreParts = [];
    if (this.ratio.value !== 'original') {
      moreParts.push(this.ratio.value === 'square' ? '1:1' : this.ratio.value);
    }
    if (this.edge.value) {
      moreParts.push(`${this.edge.value} px`);
    }
    if (formats[format].quality && Number(this.quality.value) !== 90) {
      moreParts.push(`${this.quality.value}%`);
    }
    this.form.querySelector('#more-summary').textContent = moreParts.join(' · ');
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
    return this.formatChoice === 'auto' || !this.allowed.includes(this.formatChoice)
      ? this.autoFormat
      : this.formatChoice;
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

  get planSummary() {
    const format = this.selectedFormat;
    const parts = [formats[format].label];
    const limit = this.limitBytes || this.preset.limit;
    if (limit === underMegabyte) {
      parts.push('menos de 1 MB');
    } else if (limit) {
      parts.push(`máx. ${formatSize(limit)}`);
    }

    if (this.preset.id !== 'custom') {
      const edge = this.edge.value || this.preset.edge;
      parts.push(`${edge} × ${edge} px`);
    } else if (this.edge.value) {
      parts.push(`máx. ${this.edge.value} px`);
    } else if (this.ratio.value !== 'original') {
      parts.push(`recorte ${this.ratio.value === 'square' ? '1:1' : this.ratio.value}`);
    } else if (!limit) {
      parts.push('tamaño original');
    }

    return `Salida: ${parts.join(' · ')}`;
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
