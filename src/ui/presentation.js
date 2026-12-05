const number = new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 });

export function dimensions({ width, height }) {
  return `${width} × ${height} px`;
}

export function formatSize(bytes) {
  if (bytes < 1000) return `${bytes} B`;
  if (bytes < 1_000_000) return `${number.format(Math.floor(bytes / 10) / 100)} KB`;
  return `${number.format(Math.floor(bytes / 10_000) / 100)} MB`;
}

export function message(element, value = '', error = false) {
  element.textContent = value;
  element.classList.toggle('error', error);
}
