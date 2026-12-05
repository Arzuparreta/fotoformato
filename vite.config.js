import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

export default defineConfig({
  server: {
  host: '0.0.0.0',
  port: 5174,
  strictPort: true,
  },
  build: {
    rollupOptions: {
      input: [
        fileURLToPath(new URL('./index.html', import.meta.url)),
        fileURLToPath(new URL('./compress-image/index.html', import.meta.url)),
      ],
    },
  },
});
