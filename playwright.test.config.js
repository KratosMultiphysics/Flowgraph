import { defineConfig } from '@playwright/test';

/**
 * Playwright configuration for FlowGraph E2E tests (`npm run test:e2e`).
 */
export default defineConfig({
  testDir: './tests/e2e',
  timeout: 60 * 1000,
  fullyParallel: false,
  workers: 1,
  reporter: [['list']],
  use: {
    baseURL: 'http://localhost:8182',
    viewport: { width: 1440, height: 900 },
    ...(process.env.PLAYWRIGHT_EXECUTABLE_PATH
      ? { launchOptions: { executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH } }
      : {}),
  },
  webServer: {
    command: 'node app.js',
    url: 'http://localhost:8182',
    reuseExistingServer: !process.env.CI,
    timeout: 60 * 1000,
  },
});
