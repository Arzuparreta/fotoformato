# FotoFormato

**[FotoFormato](https://fotoformato.com/)** converts, crops, resizes, and compresses photos directly in your browser — with zero server uploads, no account required, no watermarks, and full offline support via a built-in Service Worker.

Choose, drop, or paste one photo (or a batch of up to 30), set a target KB/MB size, output format, crop, or document preset, and export in a single step. Everything runs client-side with HTML5 Canvas, Web Workers, and WebAssembly; source metadata and EXIF/GPS tags are stripped automatically on export.

[Design system (Spanish)](docs/design-system.md) ·
[Telemetry & metrics (Spanish)](docs/telemetry.md) ·
[Data pipeline (Spanish)](docs/data/README.md) ·
[Automatic review protocol (Spanish)](docs/review-protocol.md)

## Pages & preloaded workflows

### English (`/en/`)

| Page | Preloaded workflow |
| --- | --- |
| [`/en/`](https://fotoformato.com/en/) | General workspace |
| [`/en/heic-to-jpg/`](https://fotoformato.com/en/heic-to-jpg/) | iPhone HEIC/HEIF to JPG with optional size limit |
| [`/en/compress-image/`](https://fotoformato.com/en/compress-image/) | Compress to an exact decimal KB or MB limit (`< 1 MB` = `999,999` bytes) |
| [`/en/photo-to-pdf/`](https://fotoformato.com/en/photo-to-pdf/) | One or multiple photos into A4 or US Letter PDF with optional weight cap |
| [`/en/us-visa-photo/`](https://fotoformato.com/en/us-visa-photo/) | US visa (DS-160): 600–1200 px square JPG ≤ 240 KB, face oval guide, 4 × 6 in printable sheet (2 copies) |

### Spanish (`/` — primary) & Portuguese (`/pt/`)

| Page | Starting settings |
| --- | --- |
| `/` · `/pt/` | General workspace |
| `/heic-a-jpg/` · `/pt/converter-heic-para-jpg/` | JPG output with optional size limit |
| `/foto-a-pdf/` · `/pt/foto-para-pdf/` | One-page or multi-page PDF (A4 or Letter) with optional size limit |
| `/heic-a-pdf/` | One-page or multi-page PDF directly from iPhone HEIC |
| `/comprimir-imagen/` · `/pt/comprimir-imagem/` | Custom KB or MB limit + shortcut strictly under 1 MB |
| `/comprimir-imagen-50-kb/` … `/comprimir-imagen-2-mb/` · `/pt/comprimir-imagem-70-kb/` | Preloaded exact KB/MB targets (`50`, `70`, `100`, `200`, `500 KB`, `< 1 MB`, `2 MB`) |
| `/redimensionar-imagen/` | Width × height in px or 25/50/75 % shortcuts without stretching |
| `/foto-perfil/github/` · `/foto-perfil/linkedin/` | Square avatar crops (`500 × 500`, `400 × 400 px`) with circular guide |
| `/foto-perfil/whatsapp/` · `/pt/foto-perfil-whatsapp/` | Square `640 × 640 px` with **Fit whole photo** padded with blur, white, or black |
| `/foto-visa-estados-unidos/` | US visa (DS-160) photo + `10 × 15 cm` printable sheet |
| `/foto-carnet/` | `26 × 32 mm` (Spanish DNI/passport/TIE/NIE): `307 × 378 px` JPG + `10 × 15 cm` sheet (12 copies) |
| `/foto-3x4/` · `/pt/foto-3x4/` | `3 × 4 cm` document photo (`354 × 472 px` JPG) + `10 × 15 cm` sheet (8 copies) |
| `/foto-4x4/` | `4 × 4 cm` square document photo (`472 × 472 px` JPG) + `10 × 15 cm` sheet (6 copies) |
| `/foto-tamano-infantil/` | Mexico's `tamaño infantil` `2.5 × 3 cm` (`300 × 360 px` JPG, max 40 KB, SRE spec) + sheet (12 copies) |
| `/foto-tamano-pasaporte/` | `3.5 × 4.5 cm` for Mexico's `credencial`, Canada and Schengen visas (`420 × 540 px` JPG, max 50 KB) + sheet (6 copies) |

## Formats, limits & offline mode

| Direction | Formats |
| --- | --- |
| Open | JPG, PNG, WebP, AVIF, GIF, BMP, TIFF, HEIC / HEIF |
| Save | JPG, PNG, WebP, AVIF, still GIF, BMP, TIFF, PDF (one or multi-page), batch ZIP (up to 30) |

- **Privacy & zero uploads:** Accepts files up to 50 MB and 64 MP (longest output edge 4096 px). Exports strip EXIF/GPS metadata. Transparent inputs stay WebP under a size limit; opaque PNG/WebP/TIFF inputs switch to JPG when a byte limit is active.
- **Quality-first compression:** Encodes at quality `>= 0.6` and shrinks pixels first before dropping quality, binary-searching to land within 97–99% of the requested KB/MB limit without blocky artifacts.
- **Offline PWA (`sw.js`):** Production builds generate `/sw.js` precaching the app shell (CSS + core JS) and caching on-demand WASM codecs as they are used, so visited tools keep working offline in airplane mode without touching analytics (`/m/`).

## Architecture

- [Format registry](src/engine/formats.js): byte-sniffing file identification and codec definitions.
- [Image engine](src/engine/image-engine.js), [Geometry](src/engine/geometry.js), [Encoding](src/engine/encoding.js), and [White background](src/engine/background.js): unified crop, resize, blur padding, size-limit search across Web Workers/Canvas, and on-demand local portrait background removal via MediaPipe (`selfie_segmenter.tflite`, CPU delegate).
- [PDF](src/engine/pdf.js), [ZIP](src/engine/zip.js), and [Print sheet](src/engine/print-sheet.js): zero-dependency binary builders (`DCTDecode` JPEG-in-PDF, uncompressed ZIP, `300 ppi` `10 × 15 cm` cut sheets).
- [Presets](src/presets.js): social avatars (`presets`) and official 300 ppi document specs (`documentPresets`).
- [i18n](src/i18n.js) & [Site builder](site/pages.js): static HTML generation from [page.html](site/page.html) + [content.js](site/content.js), symmetric `hreflang`, JSON-LD (`WebApplication`, `BreadcrumbList`, `FAQPage`), `sitemap.xml`, and `sw.js`.

## Run locally & test

Requires Node.js `^20.19.0` or `>=22.12.0`:

```sh
npm ci
npm run dev       # Local Vite dev server (port 5174)
npm run build     # Static build + sitemap.xml + sw.js in dist/
npm run seo:audit # Verify SEO invariants across all built pages
npm test          # Full Playwright suite (Chromium, Firefox, WebKit)
```

Use `npm test -- --project=chromium` for fast Chromium runs (or set `CHROMIUM_PATH` to use a system Chromium binary).

## License & third-party credits

- Code in this repository is licensed under the [MIT License](LICENSE).
- Third-party codecs, models, and icons: [libheif-js](https://github.com/catdad-experiments/libheif-js) (LGPL-3.0, loaded lazily on demand for HEIC/HEIF), [MediaPipe Tasks Vision](https://developers.google.com/mediapipe) & `selfie_segmenter.tflite` (Apache-2.0, loaded lazily on demand for document white backgrounds), [jSquash](https://github.com/jamsinclair/jSquash) (Apache-2.0), [gifenc](https://github.com/mattdesl/gifenc) (MIT), [UTIF.js](https://github.com/photopea/UTIF.js) (MIT), and [Simple Icons](https://simpleicons.org/) (CC0-1.0).
- Example portrait files: [JPG](public/sample-portrait.jpg) and [HEIC](public/sample-portrait.heic).
