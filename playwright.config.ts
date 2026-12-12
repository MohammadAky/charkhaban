import { defineConfig } from '@playwright/test'
import { selectTestDatabase } from './tests/helpers/database'

const database = selectTestDatabase()
export default defineConfig({
  testDir: './tests/e2e',
  globalSetup: './tests/e2e/global-setup.ts',
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  timeout: 120_000,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'http://localhost:3127',
    viewport: { width: 360, height: 800 },
    trace: 'on-first-retry',
    launchOptions: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH
      ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH } : {},
  },
  projects: [{ name: 'chromium', use: { browserName: 'chromium' } }],
  webServer: {
    command: 'pnpm dev --port 3127',
    url: 'http://localhost:3127/admin/login',
    reuseExistingServer: false,
    timeout: 300_000,
    env: { DATABASE_URL: database, NEXT_PUBLIC_SERVER_URL: 'http://localhost:3127' },
  },
})
