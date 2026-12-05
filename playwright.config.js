import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  use: {
    baseURL: 'http://127.0.0.1:4175',
  },
  projects: [
    { name: 'chromium', use: { browserName: 'chromium', launchOptions: { executablePath: process.env.CHROMIUM_PATH } } },
    {
      name: 'firefox',
      use: {
        browserName: 'firefox',
        // Save WebP and AVIF in this profile so headless downloads can be inspected on disk.
        launchOptions: { firefoxUserPrefs: { 'browser.download.viewableInternally.enabledTypes': 'svg,xml' } },
      },
    },
    { name: 'webkit', use: { browserName: 'webkit' } },
  ],
  webServer: {
    command: 'npm run build && npm run preview -- --host 127.0.0.1 --port 4175 --strictPort --bypass-lock',
    url: 'http://127.0.0.1:4175',
  },
});
