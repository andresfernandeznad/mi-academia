import { defineConfig, devices } from '@playwright/test';

/** Against the production build, under the same path as GitHub Pages and with its service worker. */
export default defineConfig({
  testDir: 'e2e',
  testMatch: '*.e2e.ts',
  fullyParallel: true,
  forbidOnly: !!process.env['CI'],
  retries: process.env['CI'] ? 1 : 0,
  reporter: process.env['CI'] ? [['github'], ['list']] : 'list',
  use: { baseURL: 'http://localhost:4300/mi-academia/', locale: 'es-ES', timezoneId: 'Europe/Madrid' },
  projects: [{ name: 'móvil', use: { ...devices['Pixel 7'] } }],
  webServer: { command: 'node e2e/server.ts', url: 'http://localhost:4300/mi-academia/', reuseExistingServer: !process.env['CI'] },
});
