import { defineConfig } from '@playwright/test'
export default defineConfig({
  testDir: 'tests',
  timeout: 65000,
  workers: 2,
  reporter: 'line',
  use: {
    actionTimeout: 12000,
    baseURL: 'http://127.0.0.1:4217',
    viewport: { width: 1366, height: 865 },
  },
  projects: [
    {
      name: 'chromium',
      use: {
        browserName: 'chromium',
        launchOptions: process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {},
      },
    },
    { name: 'firefox', use: { browserName: 'firefox' } },
  ],
  webServer: {
    command: 'python3 -m http.server 4217 --bind 127.0.0.1 --directory dist',
    url: 'http://127.0.0.1:4217',
    reuseExistingServer: false,
    stderr: 'ignore',
  },
})
