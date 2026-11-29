import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  // tests/visual 与 tests/component-e2e 都属于 Playwright L3 范围。
  testDir: './tests',
  testMatch: ['visual/**/*.spec.ts', 'component-e2e/**/*.spec.ts'],
  fullyParallel: true,
  reporter: 'html',
  use: {
    baseURL: 'http://127.0.0.1:6006',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: {
    command: 'pnpm storybook --host 127.0.0.1',
    url: 'http://127.0.0.1:6006',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
