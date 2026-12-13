import { createRequire } from 'node:module'
import { defineConfig } from '@playwright/test'
import { selectTestDatabase } from './tests/helpers/database'

const database = selectTestDatabase()
const origin = 'http://localhost:3127'
const resolve = createRequire(import.meta.url).resolve
const node = `"${process.execPath}"`
const next = `${node} "${resolve('next/dist/bin/next')}"`
const tsx = `${node} "${resolve('tsx/cli')}"`
process.env.DISABLE_PAYLOAD_HMR = 'true'

export default defineConfig({
  testDir: './tests/e2e',
  globalSetup: './tests/e2e/global-setup.ts',
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  timeout: 120_000,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: origin,
    headless: true,
    viewport: { width: 360, height: 800 },
    trace: 'on-first-retry',
    launchOptions: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH
      ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH } : {},
  },
  projects: [{ name: 'chromium', use: { browserName: 'chromium' } }],
  webServer: {
    command: [
      `${tsx} tests/e2e/seed-release.ts`,
      `${next} build`,
      `${next} start --hostname localhost --port 3127`,
    ].join(' && '),
    url: `${origin}/favicon.ico`,
    reuseExistingServer: false,
    timeout: 300_000,
    env: {
      DATABASE_URL: database,
      NEXT_BUILD_DIR: '.next-e2e',
      NEXT_PUBLIC_SERVER_URL: origin,
      TRUST_PROXY: 'false',
    },
  },
})
