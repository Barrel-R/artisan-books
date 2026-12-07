import { defineConfig } from '@playwright/test';

const cachedChrome = '/home/henrique/.cache/ms-playwright/chromium-1217/chrome-linux64/chrome';

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 30_000,
  use: {
    baseURL: 'http://127.0.0.1:4322',
    trace: 'on-first-retry',
    launchOptions: {
      executablePath: cachedChrome,
    },
  },
  webServer: [
    {
      command: 'node tests/e2e/mock-supabase.mjs',
      url: 'http://127.0.0.1:4399/rest/v1/site_settings',
      reuseExistingServer: false,
    },
    {
      command: 'npx astro dev --port 4322 --host 127.0.0.1 --ignore-lock',
      url: 'http://127.0.0.1:4322',
      reuseExistingServer: false,
      env: {
        PUBLIC_SUPABASE_URL: 'http://127.0.0.1:4399',
        PUBLIC_SUPABASE_ANON_KEY: 'mock-anon-key',
      },
    },
  ],
});
