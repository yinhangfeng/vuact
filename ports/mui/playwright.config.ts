import { defineConfig, devices } from '@playwright/test';
import {
  createPreviewBaseURL,
  createPreviewWebServer,
} from '../../port-tools/test/src/preview-server.mjs';

// WSLg 注入的 DISPLAY/WAYLAND_DISPLAY 会让 headless Chromium 的 rAF 冻结，
// Playwright 的可操作性检查会一直卡在 "stable"；headless 测试不需要显示服务。
delete process.env.DISPLAY;
delete process.env.WAYLAND_DISPLAY;

// 每个 port 独占端口（mui 默认 6016）：此前 antd/mui/fixture 都用 6006，
// 叠加 reuseExistingServer 会复用别的 port 的 dev server，整批用例
// ERR_CONNECTION_REFUSED。端口可用 VUACT_L3_PORT 覆盖。
const PORT = Number(process.env.VUACT_L3_PORT ?? 6016);

export default defineConfig({
  // tests/visual 与 tests/component-e2e 都属于 Playwright L3 范围。
  testDir: './tests',
  testMatch: ['visual/**/*.spec.ts', 'component-e2e/**/*.spec.ts'],
  fullyParallel: true,
  reporter: 'html',
  use: {
    baseURL: createPreviewBaseURL({ port: PORT }),
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  // 跑 `storybook:build` 的静态产物（发布到 Pages 的同一份），禁用 dev server
  // 与已有服务复用，端口冲突直接报错。
  webServer: createPreviewWebServer({ port: PORT, dir: 'storybook-static' }),
});
