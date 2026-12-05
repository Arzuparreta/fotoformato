# FotoFormato

FotoFormato converts, crops and compresses one image at a time in the browser. Choose or drop a file, paste an image, or open the example. The editor combines format, file size and crop in one export and shows the resulting format, dimensions and size before downloading.

| Page | Starting settings |
| --- | --- |
| `/` | General workspace |
| `/heic-a-jpg/` | JPG output with an optional size limit |
| `/comprimir-imagen/` | Custom KB or MB limit, with a shortcut for strictly under 1 MB |
| `/foto-perfil/github/` | Square crop with a circular guide and a GitHub-compatible output |

## Formats and limits

| Direction | Formats |
| --- | --- |
| Open | JPG, PNG, WebP, AVIF, GIF, BMP, TIFF, HEIC / HEIF |
| Save | JPG, PNG, WebP, AVIF, still GIF, BMP, TIFF |

The workspace accepts files up to 50 MB and images up to 64 megapixels. The longest output edge is capped at 4096 px. Exports rasterize one still image and omit source metadata. JPG and BMP put white behind transparent pixels. GIF supports binary transparency and up to 256 colors. TIFF output is uncompressed. Size limits use decimal KB and MB (1,000 and 1,000,000 bytes). The «Menos de 1 MB» shortcut sets a maximum of 999,999 bytes. When needed, the engine reduces quality for lossy formats and then dimensions. It reports an error if it cannot meet the limit at a required minimum size.

The recommended format keeps a supported source format or uses JPG for HEIC. With a custom size limit it prefers WebP for sources that may contain transparency. A profile preset chooses from its own supported formats.

## Architecture

- [Format registry](src/engine/formats.js) detects the file by its bytes and declares the available readers, writers and quality controls. Native browser APIs handle common formats. HEIF, TIFF, AVIF and WebP fallbacks load on demand.
- [Image engine](src/engine/image-engine.js) opens a source and exports it from one request containing format, crop, quality, dimensions and byte limit. [Geometry](src/engine/geometry.js) provides the same crop to the preview and exporter. [Encoding](src/engine/encoding.js) handles resizing, alpha and byte limits for every request. Workers keep fallback decoding and repeated encodes off the main thread where supported. The same operations can run on a document canvas.
- [Profile presets](src/presets.js) describe square framing, formats and size defaults for GitHub, Instagram, LinkedIn, Discord, X, Facebook, TikTok, YouTube, WhatsApp and Telegram. Published limits link to their sources. Other dimensions are labeled as suggestions. The engine receives the resulting generic export request.
- [Workspace](src/main.js) coordinates the photo stage, export settings and download components in [src/ui](src/ui). Starting a new job or editing a setting discards any stale export. Changing platforms keeps the same image and crop position. Returning to **Personalizado** restores the custom export settings.
- [Site pages](site/pages.js) generate the Spanish HTML, route metadata and sitemap from a shared [template](site/page.html). Vite bundles static files and targets ES module browsers down to Chrome 87, Edge 88, Firefox 78 and Safari/iOS 14 at the syntax level. Canvas feature detection covers missing worker APIs. The original `/compress-image/` URL redirects to `/comprimir-imagen/?size=200`.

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

## Project notes

- [SEO strategy and competitive audit (Spanish)](docs/seo-strategy.md)
- [Original positioning and validation plan](docs/positioning-and-validation.md)
- [Original research notes, translated into English](raw_initial_research.md)
- [libheif-js](https://github.com/catdad-experiments/libheif-js) provides the LGPL-3.0 HEIF codec. [jSquash](https://github.com/jamsinclair/jSquash), [gifenc](https://github.com/mattdesl/gifenc) and [UTIF](https://github.com/photopea/UTIF.js) provide the optional AVIF, WebP, GIF and TIFF codecs. Brand icons come from [Simple Icons](https://simpleicons.org/) and the LinkedIn wordmark symbol is rendered locally.
- The built-in image generation tool created the example portrait used in [JPG](public/sample-portrait.jpg) and [HEIC](public/sample-portrait.heic).

<details>
<summary>Example image prompt</summary>

> Photorealistic editorial sample portrait for a photo converter and square crop demo. Landscape 3:2 photograph of a young adult woman with short curly dark hair, small gold hoop earrings and an olive green work jacket. Chest-up, looking toward camera with a relaxed expression. Set the face just right of center with space above the head and on each side so the photo can also be cropped to a square. Warm terracotta stucco backdrop, soft natural sunlight from the left, subtle film grain. No text, graphics, logo, or watermark.

</details>
