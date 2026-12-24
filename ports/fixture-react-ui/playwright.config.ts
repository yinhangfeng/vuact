import { defineConfig, devices } from '@playwright/test';
import {
  createPreviewBaseURL,
  createPreviewWebServer,
} from '../../port-tools/test/src/preview-server.mjs';

// WSLg 注入的 DISPLAY/WAYLAND_DISPLAY 会让 headless Chromium 的 rAF 冻结，
// Playwright 的可操作性检查会一直卡在 "stable"；headless 测试不需要显示服务。
delete process.env.DISPLAY;
delete process.env.WAYLAND_DISPLAY;

// 独占端口（fixture 默认 6026），避免和 antd 6006 / mui 6016 撞车。
const PORT = Number(process.env.VUACT_L3_PORT ?? 6026);

export default defineConfig({
  testDir: './tests/visual',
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
  // 与 antd/mui 一致：跑静态构建产物，禁用 dev server 与已有服务复用。
  webServer: createPreviewWebServer({ port: PORT, dir: 'storybook-static' }),
});
