import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/browser',
  workers: 1,
  timeout: 240000,
  expect: { timeout: 15000 },
  reporter: [['list'], ['json', { outputFile: 'audit/browser-results.json' }]],
  use: { actionTimeout: 15000, navigationTimeout: 30000, browserName: 'chromium', channel: 'chrome', baseURL: process.env.AUDIT_ADMIN_URL || 'http://localhost:4184', viewport: { width: 1440, height: 1000 }, screenshot: 'only-on-failure', trace: 'off' },
  webServer: {
    command: 'bun --bun node_modules/vite/bin/vite.js preview --host localhost --port 4184 --strictPort',
    url: 'http://localhost:4184',
    reuseExistingServer: false,
    timeout: 30000,
  },
});
