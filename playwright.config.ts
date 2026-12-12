import { defineConfig, devices } from '@playwright/test'

// Runs against the static build (`npm run build` first). Uses the system Chrome.
export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 60_000,
  fullyParallel: false,
  reporter: [['list']],
  use: {
    baseURL: 'http://localhost:4173',
    channel: 'chrome',
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'npx serve .output/public -l 4173 -s --no-clipboard',
    url: 'http://localhost:4173',
    reuseExistingServer: true,
    timeout: 60_000,
  },
  projects: [
    { name: 'mobile', use: { ...devices['iPhone 13'], channel: 'chrome', browserName: 'chromium' } },
    { name: 'desktop', use: { viewport: { width: 1280, height: 900 } } },
  ],
})
