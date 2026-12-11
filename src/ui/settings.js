import { formats, outputFormats } from '../engine/formats.js';
import { MAX_EXPORT_EDGE } from '../engine/geometry.js';
import { allPresets, cropRatios, presets } from '../presets.js';
import { event } from '../telemetry.js';
import { icon } from './icons.js';
import { formatSize } from './presentation.js';

const primaryFormatIds = ['jpeg', 'png', 'webp'];
const alphaFormats = ['png', 'webp', 'avif', 'gif', 'tiff'];
const bytesPerUnit = { KB: 1_000, MB: 1_000_000 };
const underMegabyte = bytesPerUnit.MB - 1;

function formatCaveat(id, hasAlpha) {
  if (hasAlpha && (id === 'jpeg' || id === 'bmp' || id === 'pdf')) {
    return 'El fondo transparente quedará blanco.';
  }
  if (id === 'avif') {
    return 'Puede tardar unos segundos.';
  }
  return '';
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
    this.sizeAction = form.querySelector('#size-action');
    this.sizeSummary = form.querySelector('#size-summary');
    this.halfButton = form.querySelector('#half-size');
    this.underMegabyteButton = form.querySelector('#under-megabyte');
    this.clearLimitButton = form.querySelector('#clear-limit');
    this.limitChoices = Array.from(form.querySelectorAll('[data-limit-amount]'), (button) => {
      const { limitAmount, limitUnit } = button.dataset;
      const amount = Number(limitAmount);
      return { button, amount, unit: limitUnit, bytes: amount * bytesPerUnit[limitUnit] };
    });
    this.formatLocked = form.querySelector('#format-locked');
    this.formatPicker = form.querySelector('#format-picker');
    this.formatPrimary = form.querySelector('#format-primary');
    this.formatExtra = form.querySelector('#format-extra');
    this.pdfPageField = form.querySelector('#pdf-page-field');
    this.pdfPage = form.querySelector('#pdf-page');
    this.presetSpec = form.querySelector('#preset-spec');
    this.presetSpecNote = form.querySelector('#preset-spec-note');
    this.presetSpecLink = form.querySelector('#preset-spec-link');
    this.presetBanner = form.querySelector('#preset-banner');
    this.presetBannerIcon = form.querySelector('#preset-banner-icon');
    this.presetBannerName = form.querySelector('#preset-banner-name');
    this.presetBannerNote = form.querySelector('#preset-banner-note');
    this.presetBannerLink = form.querySelector('#preset-banner-link');
    this.clearPresetButton = form.querySelector('#clear-preset');
    this.resizeAction = form.querySelector('#resize-action');
    this.resizeWidth = form.querySelector('#resize-width');
    this.resizeHeight = form.querySelector('#resize-height');
    this.keepRatio = form.querySelector('#keep-ratio');
    this.scaleButtons = [...form.querySelectorAll('[data-scale]')];
    this.resizeLead = 'width';

    // "Cambiar tamaño": with the proportion kept, the other side follows the
    // crop (or the photo). Without it, both sides set a new crop proportion.
    for (const [input, lead] of [[this.resizeWidth, 'width'], [this.resizeHeight, 'height']]) {
      input.addEventListener('input', () => {
        this.resizeLead = lead;
        this.scale = null;
        this.syncResize();
      });
    }
    this.keepRatio.addEventListener('change', () => this.syncResize());
    for (const button of this.scaleButtons) {
      button.addEventListener('click', () => {
        const scale = Number(button.dataset.scale);
        this.scale = this.scale === scale ? null : scale;
        this.keepRatio.checked = true;
        if (!this.scale) this.resizeWidth.value = this.resizeHeight.value = '';
        this.syncResize();
        this.updateDetails();
        this.onChange();
      });
    }

    this.sizeAction.querySelector('summary').addEventListener('click', (clickEvent) => {
      if (this.sizeAction.dataset.alwaysOpen === 'true') clickEvent.preventDefault();
    });

    for (const { button, amount, unit, bytes } of this.limitChoices) {
      button.addEventListener('click', () => {
        const selected = !this.strictMegabyte && this.limitBytes === bytes;
        this.setLimit(selected ? '' : amount, unit);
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
    this.selectPreset(allPresets.find(({ id }) => id === form.dataset.preset) ?? presets[0]);
    form.addEventListener('input', (inputEvent) => {
      if (inputEvent.target.name === 'preset') return;
      if (inputEvent.target === this.limit || inputEvent.target === this.unit) this.strictMegabyte = false;
      if (inputEvent.target === this.ratio) this.syncResize();
      this.updateDetails();
      this.onChange();
    });
  }

  get cropRatio() {
    return this.ratio.value === 'preset' ? this.preset.ratio : cropRatios[this.ratio.value];
  }

  // Size of the crop (or the whole photo) before zooming, the 100 % reference.
  get baseSize() {
    return this.baseSizeFor(this.sourceSize);
  }

  baseSizeFor(size) {
    if (!size) return null;
    const { width, height } = size;
    const ratio = this.cropRatio;
    if (!ratio) return { width, height };
    const cropWidth = Math.min(width, height * ratio);
    return { width: cropWidth, height: cropWidth / ratio };
  }

  syncResize() {
    const base = this.baseSize;
    if (!base) return;
    if (this.scale) {
      this.resizeWidth.value = Math.max(1, Math.round(base.width * this.scale / 100));
      this.resizeHeight.value = Math.max(1, Math.round(base.height * this.scale / 100));
      return;
    }
    if (!this.keepRatio.checked) return;
    const ratio = base.width / base.height;
    const [lead, follow, convert] = this.resizeLead === 'width'
      ? [this.resizeWidth, this.resizeHeight, (value) => value / ratio]
      : [this.resizeHeight, this.resizeWidth, (value) => value * ratio];
    if (!lead.value) follow.value = '';
    else if (lead.validity.valid) follow.value = Math.min(MAX_EXPORT_EDGE, Math.max(1, Math.round(convert(lead.valueAsNumber))));
  }

  get exactSize() {
    if (this.preset.id !== 'custom') return null;
    const sides = [this.resizeWidth, this.resizeHeight];
    if (!sides.every((input) => input.value && input.validity.valid)) return null;
    return { width: this.resizeWidth.valueAsNumber, height: this.resizeHeight.valueAsNumber };
  }

  // The same "Cambiar tamaño" settings applied to another photo of a batch:
  // percentages and a kept proportion follow that photo's own size.
  exactSizeFor(size) {
    const exact = this.exactSize;
    if (!exact || !size || size === this.sourceSize) return exact;
    const base = this.baseSizeFor(size);
    const side = (value) => Math.min(MAX_EXPORT_EDGE, Math.max(1, Math.round(value)));
    if (this.scale) return { width: side(base.width * this.scale / 100), height: side(base.height * this.scale / 100) };
    if (!this.keepRatio.checked) return exact;
    const ratio = base.width / base.height;
    return this.resizeLead === 'width'
      ? { width: exact.width, height: side(exact.width / ratio) }
      : { width: side(exact.height * ratio), height: exact.height };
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

    // Non-square presets (documents) add their own option to the crop select.
    let presetRatio = this.ratio.querySelector('option[value="preset"]');
    if (!custom && preset.ratio && preset.ratio !== 1) {
      if (!presetRatio) {
        presetRatio = document.createElement('option');
        presetRatio.value = 'preset';
        this.ratio.append(presetRatio);
      }
      presetRatio.textContent = preset.ratioLabel;
      this.ratio.value = 'preset';
    } else {
      presetRatio?.remove();
      this.ratio.value = custom ? this.custom.ratio : 'square';
    }
    this.ratio.disabled = !custom;
    this.edge.value = custom ? this.custom.edge : preset.edge;
    this.edge.min = preset.minEdge ?? 1;
    this.edge.max = preset.edge ?? MAX_EXPORT_EDGE;
    this.edge.placeholder = preset.edge ?? 'Original';
    // Empty fields inherit preset limits. Smaller user limits still fit the same contract.
    this.limit.value = custom ? this.custom.limit : '';
    this.unit.value = custom ? this.custom.unit : 'KB';
    this.strictMegabyte = custom && Boolean(this.custom.strictMegabyte);
    this.limit.placeholder = preset.limit ? `Máx. ${formatSize(preset.limit)}` : 'Límite de peso';
    this.quality.value = this.custom.quality;
    const radio = this.buttons.find(({ value }) => value === preset.id);
    if (radio) radio.checked = true;

    const note = this.form.querySelector('#preset-note');
    const link = this.form.querySelector('#preset-link');
    note.textContent = preset.notes ?? '';
    this.form.querySelector('.preset-help').hidden = !preset.notes;
    this.form.querySelector('#preset-summary').textContent = custom ? '' : preset.name;
    link.hidden = !preset.help;
    if (preset.help) link.href = preset.help;
    else link.removeAttribute('href');

    const lockedPreset = Boolean(this.form.dataset.preset);
    this.presetSpec.hidden = custom || !lockedPreset;
    this.presetBanner.hidden = custom || lockedPreset;
    if (!custom && lockedPreset) {
      this.presetSpecNote.textContent = preset.notes ?? '';
      this.presetSpecLink.hidden = !preset.help;
      if (preset.help) this.presetSpecLink.href = preset.help;
      else this.presetSpecLink.removeAttribute('href');
    } else if (!custom) {
      this.presetBannerIcon.innerHTML = icon(preset.id);
      this.presetBannerName.textContent = preset.name;
      this.presetBannerNote.textContent = preset.notes ?? '';
      this.presetBannerLink.hidden = !preset.help;
      if (preset.help) this.presetBannerLink.href = preset.help;
      else this.presetBannerLink.removeAttribute('href');
    }

    this.updateDetails();
    this.onChange();
  }

  renderFormatPicker() {
    if (this.lockedFormat) {
      this.formatPicker.hidden = true;
      this.formatLocked.hidden = false;
      this.formatLocked.textContent = formats[this.lockedFormat].label;
      return;
    }
    this.formatPicker.hidden = false;
    this.formatLocked.hidden = true;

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
        `<button type="button" class="ff-segment" data-format="auto" aria-pressed="${this.formatChoice === 'auto'}">Auto (${formats[this.autoFormat].label})</button>`,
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
    const hasAlpha = this.sourceAlpha;
    this.form.querySelector('#format-note').textContent = this.lockedFormat
      ? ''
      : formatCaveat(format, hasAlpha);

    const limit = this.limitBytes || this.preset.limit;
    if (this.sizeAction.dataset.alwaysOpen !== 'true') {
      this.sizeSummary.textContent = limit === underMegabyte
        ? 'Menos de 1 MB' : limit ? formatSize(limit) : '';
    }
    this.clearLimitButton.hidden = !this.limit.value;

    this.form.querySelector('#quality-field').hidden = !formats[format].quality;
    this.pdfPageField.hidden = format !== 'pdf';
    this.form.querySelector('#quality-value').value = `${this.quality.value}%`;

    const half = this.halfLimit;
    this.halfButton.disabled = half === 0;
    // "La mitad" depends on one photo's weight; with several photos it would mislead.
    this.halfButton.hidden = Boolean(this.batch);
    this.halfButton.setAttribute('aria-pressed', String(half > 0 && this.limitBytes === half));
    for (const { button, bytes } of this.limitChoices) {
      button.hidden = this.maximumLimit < bytes;
      button.setAttribute('aria-pressed', String(!this.strictMegabyte && this.limitBytes === bytes));
    }
    this.underMegabyteButton.hidden = this.maximumLimit <= underMegabyte;
    this.underMegabyteButton.setAttribute('aria-pressed', String(this.strictMegabyte));

    const custom = this.preset.id === 'custom';
    const exact = this.exactSize;
    this.resizeAction.hidden = !custom;
    this.edge.disabled = !custom ? false : Boolean(exact);
    for (const button of this.scaleButtons) {
      button.setAttribute('aria-pressed', String(this.scale === Number(button.dataset.scale)));
    }
    this.form.querySelector('#resize-summary').textContent = exact
      ? (this.scale ? `${this.scale} %` : `${exact.width} × ${exact.height} px`) : '';
    const base = this.baseSize;
    this.resizeWidth.placeholder = base ? String(Math.round(base.width)) : '';
    this.resizeHeight.placeholder = base ? String(Math.round(base.height)) : '';
    const notes = [];
    if (exact && !this.keepRatio.checked) {
      notes.push('La foto se recorta a esta proporción. Para no recortar nada, marca «Foto completa» en la vista previa.');
    }
    if (exact && base && exact.width > Math.round(base.width) + 1) {
      notes.push('Ampliar no añade detalle: la foto se verá más suave que la original.');
    }
    this.form.querySelector('#resize-note').textContent = notes.join(' ');

    const moreParts = [];
    if (this.ratio.value === 'preset') {
      moreParts.push(this.preset.ratioLabel);
    } else if (this.ratio.value !== 'original') {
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
    this.sourceSize = source ? { width: source.width, height: source.height } : null;
    this.syncResize();
    this.sourceFormat = source?.format;
    this.sourceAlpha = source ? (source.hasAlpha ?? alphaFormats.includes(source.format)) : false;
    this.sourceBytes = source?.file.size;
    this.updateDetails();
  }

  get autoFormat() {
    return this.autoFormatFor(this.sourceFormat, this.sourceAlpha);
  }

  autoFormatFor(sourceFormat, sourceAlpha) {
    if (this.lockedFormat) return this.lockedFormat;
    if (this.preset.id === 'custom') {
      if (this.limitBytes && sourceAlpha) return 'webp';
      if (this.limitBytes && alphaFormats.includes(sourceFormat)) return 'jpeg';
      return this.allowed.includes(sourceFormat) ? sourceFormat : 'jpeg';
    }
    if (sourceAlpha && this.allowed.includes('png')) return 'png';
    return this.allowed[0];
  }

  get selectedFormat() {
    return this.selectedFormatFor(this.sourceFormat, this.sourceAlpha);
  }

  selectedFormatFor(sourceFormat, sourceAlpha) {
    if (this.lockedFormat) return this.lockedFormat;
    return this.formatChoice === 'auto' || !this.allowed.includes(this.formatChoice)
      ? this.autoFormatFor(sourceFormat, sourceAlpha)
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
    const custom = this.preset.id === 'custom';
    const exact = this.exactSize;
    return {
      ratio: exact && !this.keepRatio.checked ? exact.width / exact.height : this.cropRatio,
      guide: custom ? null : this.preset.document ? 'face' : 'circle',
      face: this.preset.face,
      background: formats[this.selectedFormat].background,
    };
  }

  // `source` is another photo of a batch; without it, the photo on screen.
  request(crop, fill, source) {
    const invalid = this.form.querySelector('input:invalid');
    if (invalid) {
      const section = invalid.closest('details');
      if (section) section.open = true;
      invalid.reportValidity();
      return null;
    }

    const format = source
      ? this.selectedFormatFor(source.format, source.hasAlpha ?? alphaFormats.includes(source.format))
      : this.selectedFormat;
    const exact = source ? this.exactSizeFor({ width: source.width, height: source.height }) : this.exactSize;
    return {
      format,
      ratio: this.framing.ratio,
      crop,
      edge: this.edge.valueAsNumber || this.preset.edge || MAX_EXPORT_EDGE,
      minEdge: this.preset.minEdge ?? 1,
      limit: this.limitBytes || this.preset.limit || Infinity,
      quality: this.quality.valueAsNumber / 100,
      ...(format === 'pdf' ? { page: this.pdfPage.value } : {}),
      ...(exact ?? {}),
      ...(fill ? { fill } : {}),
    };
  }
}
