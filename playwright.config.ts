import { defineConfig, devices } from '@playwright/test';

/** Tests e2e sur le build de production servi par `vite preview` (mêmes headers que la prod). */
export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:4173',
    // Utilise le Chrome installé localement (pas de téléchargement de navigateur). En CI : `npx playwright install chromium`.
    channel: process.env.CI ? undefined : 'chrome',
  },
  projects: [
    {
      name: 'desktop',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
    },
    { name: 'mobile', use: { ...devices['Pixel 7'], viewport: { width: 375, height: 812 } } },
  ],
  webServer: {
    command: 'npm run preview -- --port 4173 --strictPort',
    url: 'http://localhost:4173',
    reuseExistingServer: true,
  },
});
