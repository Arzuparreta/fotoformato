import { copyFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import { pageEntries, sitePages } from './site/pages.js';

function mediapipeAssets() {
  const wasmDir = fileURLToPath(new URL('./node_modules/@mediapipe/tasks-vision/wasm', import.meta.url));
  const mime = { '.js': 'text/javascript; charset=utf-8', '.wasm': 'application/wasm' };
  const runtimeFiles = ['vision_wasm_internal.js', 'vision_wasm_internal.wasm'];
  return {
    name: 'mediapipe-assets',
    configureServer(server) {
      server.middlewares.use('/mediapipe', (req, res, next) => {
        const clean = (req.url || '/').split('?')[0].replace(/^\/+/, '');
        if (!clean || clean.includes('..')) return next();
        const file = resolve(wasmDir, clean);
        if (!file.startsWith(wasmDir) || !existsSync(file)) return next();
        res.setHeader('Content-Type', mime[extname(file)] || 'application/octet-stream');
        res.end(readFileSync(file));
      });
    },
    writeBundle(options) {
      const outDir = options.dir || fileURLToPath(new URL('./dist', import.meta.url));
      const destDir = resolve(outDir, 'mediapipe');
      mkdirSync(destDir, { recursive: true });
      for (const file of runtimeFiles) {
        copyFileSync(resolve(wasmDir, file), resolve(destDir, file));
      }
    },
  };
}

export default defineConfig({
  base: './',
  appType: 'mpa',
  plugins: [sitePages(), mediapipeAssets()],
  server: {
    host: '0.0.0.0',
    port: 5174,
    strictPort: true,
  },
  worker: { format: 'es' },
  build: {
    target: ['chrome87', 'edge88', 'firefox78', 'safari14', 'ios14'],
    license: true,
    rollupOptions: {
      input: [
        ...pageEntries,
        fileURLToPath(new URL('./compress-image/index.html', import.meta.url)),
      ],
    },
  },
});
