import { defineConfig, devices } from '@playwright/test'

/**
 * E2E suite for Polaroid Studio.
 * Uses the locally installed Google Chrome (no Playwright browser download needed).
 * For CI without Chrome, run `npx playwright install chromium` and drop the `channel`.
 */
export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: 0,
  workers: 1,
  reporter: process.env.CI ? 'list' : [['list']],
  timeout: 30_000,
  use: {
    baseURL: 'http://localhost:5173',
    headless: true,
    acceptDownloads: true,
    trace: 'on-first-retry',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'], channel: 'chrome' } },
  ],
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:5173',
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
})
