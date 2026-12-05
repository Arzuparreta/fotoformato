import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import { pageEntries, sitePages } from './site/pages.js';

export default defineConfig({
  base: './',
  appType: 'mpa',
  plugins: [sitePages()],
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
