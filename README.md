# Profile Photo

Profile Photo is a mobile web tool for converting or compressing an image, with an optional crop for the site where you plan to upload it.

## Try it locally

Use Node.js 20.19+ on the Node 20 line, or Node.js 22.12 or later.

```sh
npm ci
npm run dev
```

Open the URL Vite prints, usually `http://localhost:5173`. Both tools offer **Try an example**.

The `server.host` setting in `vite.config.js` is `0.0.0.0`, so Vite listens on the LAN and Tailscale IPv4 interfaces on the same TCP port.

Vite starts at port 5173 by default. To choose another port for one run, use `npm run dev -- --port 5174 --strictPort`. To set it for every run, add `port: 5174` and `strictPort: true` to the `server` block in `vite.config.js`. Strict mode makes Vite exit if the requested port is already in use.

- **HEIC to JPG** (`/`) opens HEIC, HEIF, JPG, PNG and WebP files and offers a JPG as soon as the conversion finishes. JPG exports use a white background for transparent pixels.
- **Compress image** (`/compress-image/`) accepts the same inputs and targets a maximum size in KB (1 KB = 1,000 bytes). It adjusts quality and, when needed, dimensions. It keeps transparency for PNG and WebP inputs and offers the original JPG, PNG or WebP if it already fits and the compressed version would be larger.
- **Prepare for GitHub** is available after selecting a photo in either tool. Adjust the square crop and download a separate JPG or PNG up to 500 × 500 px and below 1 MB. The editor links to the upload settings. [GitHub profile-picture requirements](https://docs.github.com/en/account-and-profile/reference/profile-reference#profile-picture-requirements)

Image processing and downloads happen in the browser. The app accepts one file at a time, up to 50 MB. New exports cap the longest edge at 4096 px and save a single still image. This prototype targets modern browsers. An upload to a GitHub account and testing on a physical iPhone are part of the validation plan.

## Build and test

```sh
npm run build
npm run preview
```

In another terminal, run the browser tests.

```sh
npx playwright install chromium
npm test
```

The build produces a static site in `dist/`. The browser tests build and serve it, then check HEIC decoding, exact file-size limits, crop adjustment, transparency, and recovery after an invalid file. Set `CHROMIUM_PATH` to use an installed Chromium binary for the tests.

## Project notes

- [Positioning and validation plan](docs/positioning-and-validation.md)
- [Original research notes, translated into English](raw_initial_research.md)
- [heic-to](https://github.com/hoppergee/heic-to/tree/v1.6.7) provides the browser fallback for HEIC decoding using libheif. The dependency is LGPL-3.0. [Source and license](https://github.com/hoppergee/heic-to)

The built-in image generation tool created the example portrait used in [JPG](public/sample-portrait.jpg) and [HEIC](public/sample-portrait.heic). This was the generation prompt.

> Photorealistic editorial sample portrait for a photo converter and square crop demo. Landscape 3:2 photograph of a young adult woman with short curly dark hair, small gold hoop earrings and an olive green work jacket. Chest-up, looking toward camera with a relaxed expression. Set the face just right of center with space above the head and on each side so the photo can also be cropped to a square. Warm terracotta stucco backdrop, soft natural sunlight from the left, subtle film grain. No text, graphics, logo, or watermark.
