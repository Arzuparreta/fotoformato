import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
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
        fileURLToPath(new URL('./index.html', import.meta.url)),
        fileURLToPath(new URL('./compress-image/index.html', import.meta.url)),
      ],
    },
  },
});
