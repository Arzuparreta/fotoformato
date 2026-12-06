// Wraps a JPEG in a one-page PDF without re-encoding it (DCTDecode), so the
// PDF weighs the JPEG plus about 700 bytes and the byte-limit search of the
// encoder works the same as for JPG. Runs in workers (no DOM).

// Page sizes in PDF points (1/72 inch).
export const PAGE_SIZES = {
  a4: [595.28, 841.89], // 210 × 297 mm
  letter: [612, 792], // 8.5 × 11 in (216 × 279 mm)
};
const MARGIN = 28.35; // 10 mm

const number = (value) => Number(value.toFixed(2)).toString();

export function pagePlacement(width, height, page = 'a4') {
  const [shortSide, longSide] = PAGE_SIZES[page] ?? PAGE_SIZES.a4;
  // The page follows the photo orientation.
  const [pageWidth, pageHeight] = width > height ? [longSide, shortSide] : [shortSide, longSide];
  const scale = Math.min((pageWidth - 2 * MARGIN) / width, (pageHeight - 2 * MARGIN) / height);
  const drawWidth = width * scale;
  const drawHeight = height * scale;
  return {
    pageWidth, pageHeight, drawWidth, drawHeight,
    x: (pageWidth - drawWidth) / 2,
    y: (pageHeight - drawHeight) / 2,
  };
}

export function jpegToPdf(jpeg, width, height, page) {
  return jpegsToPdf([{ jpeg, width, height }], page);
}

// One page per photo, each oriented like its photo.
export function jpegsToPdf(photos, page) {
  const encoder = new TextEncoder();
  const objects = ['<< /Type /Catalog /Pages 2 0 R >>', null];
  const kids = [];
  for (const { jpeg, width, height } of photos) {
    const place = pagePlacement(width, height, page);
    const pageId = objects.length + 1;
    const content = `q ${number(place.drawWidth)} 0 0 ${number(place.drawHeight)} ${number(place.x)} ${number(place.y)} cm /Im0 Do Q`;
    kids.push(`${pageId} 0 R`);
    objects.push(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${number(place.pageWidth)} ${number(place.pageHeight)}] ` +
        `/Resources << /XObject << /Im0 ${pageId + 2} 0 R >> >> /Contents ${pageId + 1} 0 R >>`,
      `<< /Length ${content.length} >>\nstream\n${content}\nendstream`,
      [
        `<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB ` +
          `/BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`,
        jpeg,
        '\nendstream',
      ],
    );
  }
  objects[1] = `<< /Type /Pages /Kids [${kids.join(' ')}] /Count ${photos.length} >>`;

  const parts = [];
  let length = 0;
  const push = (part) => {
    const bytes = typeof part === 'string' ? encoder.encode(part) : part;
    parts.push(bytes);
    length += bytes.length;
  };

  // The binary comment tells transfer tools the file is not plain text.
  push('%PDF-1.4\n');
  push(new Uint8Array([0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a]));
  const offsets = [];
  objects.forEach((body, index) => {
    offsets.push(length);
    push(`${index + 1} 0 obj\n`);
    for (const piece of [body].flat()) push(piece);
    push('\nendobj\n');
  });
  const xref = length;
  push(`xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`);
  for (const offset of offsets) push(`${String(offset).padStart(10, '0')} 00000 n \n`);
  push(`trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);

  const output = new Uint8Array(length);
  let position = 0;
  for (const bytes of parts) {
    output.set(bytes, position);
    position += bytes.length;
  }
  return output;
}
