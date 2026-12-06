# FotoFormato

FotoFormato converts, crops and compresses one image at a time in the browser. Choose or drop a file, paste an image, or open the example. The editor combines format, file size and crop in one export and shows the resulting format, dimensions and size before downloading.

[Positioning and monetization strategy (Spanish)](docs/seo-strategy.md) ·
[Decision log (Spanish)](docs/decisions.md) ·
[Automatic review protocol (Spanish)](docs/review-protocol.md) ·
[Verifiable SEO research & backlog (Spanish)](docs/seo-research.md) ·
[Telemetry and metrics (Spanish)](docs/telemetry.md)

| Page | Starting settings |
| --- | --- |
| `/` | General workspace |
| `/heic-a-jpg/` | JPG output with an optional size limit |
| `/foto-a-pdf/` | One-page PDF (A4 or Letter) from any supported photo, with an optional size limit |
| `/heic-a-pdf/` | One-page PDF (A4 or Letter) from an iPhone HEIC, with an optional size limit |
| `/comprimir-imagen/` | Custom KB or MB limit, with a shortcut for strictly under 1 MB |
| `/comprimir-imagen-50-kb/` | Preloaded `50 KB` limit |
| `/comprimir-imagen-100-kb/` | Preloaded `100 KB` limit |
| `/comprimir-imagen-200-kb/` | Preloaded `200 KB` limit |
| `/comprimir-imagen-500-kb/` | Preloaded `500 KB` limit |
| `/comprimir-imagen-1-mb/` | Preloaded strictly under 1 MB (`999,999` bytes) limit |
| `/comprimir-imagen-2-mb/` | Preloaded `2 MB` limit |
| `/foto-perfil/github/` | Square crop with a circular guide and a GitHub-compatible output |
| `/foto-perfil/linkedin/` | Square crop (`400 × 400 px`) with a circular guide and a LinkedIn-compatible output |
| `/foto-perfil/whatsapp/` | Square `640 × 640 px` with **Foto completa** on: the whole photo inside the square, padded with a blurred copy, white or black |
| `/redimensionar-imagen/` | **Cambiar tamaño** open: width × height in px, keep proportion, 25/50/75 % shortcuts |
| `/foto-visa-estados-unidos/` | US visa (DS-160) photo: square, 600–1200 px, JPG ≤ 240 KB, face guide, 10 × 15 print sheet |
| `/foto-carnet/` | 26 × 32 mm document photo (Spanish DNI): `307 × 378 px` JPG, face guide, 10 × 15 print sheet with 12 copies |
| `/foto-3x4/` | 3 × 4 cm document photo: `354 × 472 px` JPG, face guide, 10 × 15 print sheet with 8 copies |

## Formats and limits

| Direction | Formats |
| --- | --- |
| Open | JPG, PNG, WebP, AVIF, GIF, BMP, TIFF, HEIC / HEIF |
| Save | JPG, PNG, WebP, AVIF, still GIF, BMP, TIFF, PDF (one page) |

The workspace accepts files up to 50 MB and images up to 64 megapixels. The longest output edge is capped at 4096 px. Exports rasterize one still image and omit source metadata. JPG, BMP and PDF put white behind transparent pixels. GIF supports binary transparency and up to 256 colors. TIFF output is uncompressed. PDF output is one A4 or Letter page, oriented like the photo, with the photo centred inside a 10 mm margin; the photo is embedded as the engine's JPG without re-encoding ([pdf.js](src/engine/pdf.js)), so byte limits work as for JPG and the PDF carries no metadata. An exact size (**Cambiar tamaño**, width × height up to 4096 px, enlarging included) fixes the output pixels; a different proportion crops instead of stretching. **Foto completa** lets the crop zoom out below 1 until it contains the whole photo and fills the rest with a blurred copy (downscaled to 24 px and scaled back up, so it looks the same in every browser and in workers), white or black. Size limits use decimal KB and MB (1,000 and 1,000,000 bytes). The «Menos de 1 MB» shortcut sets a maximum of 999,999 bytes. When needed, the engine lowers quality for lossy formats down to 0.6, then reduces dimensions while keeping that quality, and binary-searches the quality that uses most of the limit (97–99 % in measurements). It only goes below 0.6 when a preset's minimum size prevents shrinking further, and reports an error if it still cannot meet the limit.

The recommended format keeps a supported source format or uses JPG for HEIC. With a custom size limit it uses WebP only for sources that actually contain transparent pixels; opaque PNG, WebP, AVIF, GIF or TIFF sources are saved as JPG. A profile preset chooses from its own supported formats.

## Architecture

- [Format registry](src/engine/formats.js) detects the file by its bytes and declares the available readers, writers and quality controls. Native browser APIs handle common formats. HEIF, TIFF, AVIF and WebP fallbacks load on demand.
- [Image engine](src/engine/image-engine.js) opens a source and exports it from one request containing format, crop, quality, dimensions and byte limit. [Geometry](src/engine/geometry.js) provides the same crop to the preview and exporter. [Encoding](src/engine/encoding.js) handles resizing, alpha and byte limits for every request. Workers keep fallback decoding and repeated encodes off the main thread where supported. The same operations can run on a document canvas.
- [Profile presets](src/presets.js) describe square framing, formats and size defaults for GitHub, Instagram, LinkedIn, Discord, X, Facebook, TikTok, YouTube, WhatsApp and Telegram. Published limits link to their sources. Other dimensions are labeled as suggestions. Document presets (`documentPresets`) add a non-square ratio, pixel sizes computed from millimetres at 300 ppi, a fixed JPG format and byte limit, an oval face guide and the printed size used by the [print sheet](src/engine/print-sheet.js), which lays out as many real-size copies as fit on a 10 × 15 cm JPG at 300 ppi. The engine receives the resulting generic export request.
- Brazilian Portuguese pages live under `/pt/`. The interface is written in Spanish and [i18n.js](src/i18n.js) translates it: at build time for the static HTML of `/pt/` pages, and in the browser for the text the editor writes later. Each `/pt/` page links to its Spanish version with `hreflang`.
- Several photos (up to 30) can be chosen or dropped at once. The first one is shown and edited; the same settings apply to all (crop centred on the others, auto format and percentages per photo). They download as a [ZIP](src/engine/zip.js) (stored, not recompressed) or, with PDF, as one multi-page PDF where the weight limit covers the whole file.
- [Workspace](src/main.js) coordinates the photo stage, export settings and download components in [src/ui](src/ui). Starting a new job or editing a setting discards any stale export. Changing platforms keeps the same image and crop position. Returning to **Personalizado** restores the custom export settings.
- [Site pages](site/pages.js) generate the Spanish HTML, route metadata and sitemap from a shared [template](site/page.html). [Page guides](site/content.js) hold the per-page text and FAQs rendered below the tool and in `FAQPage` JSON-LD. Vite bundles static files and targets ES module browsers down to Chrome 87, Edge 88, Firefox 78 and Safari/iOS 14 at the syntax level. Canvas feature detection covers missing worker APIs. The original `/compress-image/` URL redirects to `/comprimir-imagen/?size=200`.

## Run locally

Use Node.js 20.19+ on the Node 20 line, or Node.js 22.12 or later.

```sh
npm ci
npm run dev
```

Open `http://localhost:5174`. The development server also listens on IPv4 LAN interfaces. Run `npm run build` to produce the static site in `dist/`.

## Tests

```sh
npx playwright install chromium firefox webkit
npm test
```

Playwright builds and serves the production output. The suite covers HEIC, format round-trips, exact file-size limits, crop adjustment, alpha handling, the canvas fallback, invalid file recovery and the legacy URL. Use `npm test -- --project=chromium` to run a single engine, or set `CHROMIUM_PATH` to use an installed Chromium binary. Mobile layout is exercised at a narrow viewport. Physical-device uploads are outside the automated suite.

## Credits

- [libheif-js](https://github.com/catdad-experiments/libheif-js) provides the LGPL-3.0 HEIF codec. [jSquash](https://github.com/jamsinclair/jSquash), [gifenc](https://github.com/mattdesl/gifenc) and [UTIF](https://github.com/photopea/UTIF.js) provide the optional AVIF, WebP, GIF and TIFF codecs. Brand icons come from [Simple Icons](https://simpleicons.org/) and the LinkedIn wordmark symbol is rendered locally.
- The generated example portrait is available as [JPG](public/sample-portrait.jpg) and [HEIC](public/sample-portrait.heic).
