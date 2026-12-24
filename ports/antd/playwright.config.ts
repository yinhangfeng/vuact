import { defineConfig, devices } from '@playwright/test';
import {
  createPreviewBaseURL,
  createPreviewWebServer,
} from '../../port-tools/test/src/preview-server.mjs';

// WSLg 注入的 DISPLAY/WAYLAND_DISPLAY 会让 headless Chromium 的 rAF 冻结，
// Playwright 的可操作性检查会一直卡在 "stable"；headless 测试不需要显示服务。
delete process.env.DISPLAY;
delete process.env.WAYLAND_DISPLAY;

// 每个 port 独占端口：此前三个 port 都用 6006，叠加 reuseExistingServer
// 会出现「复用别的 port / 上一轮遗留的 dev server」，整批用例
// ERR_CONNECTION_REFUSED。端口可用 VUACT_L3_PORT 覆盖。
const PORT = Number(process.env.VUACT_L3_PORT ?? 6006);

export default defineConfig({
  // tests/visual 与 tests/component-e2e 都属于 Playwright L3 范围。
  testDir: './tests',
  testMatch: ['visual/**/*.spec.ts', 'component-e2e/**/*.spec.ts'],
  expect: {
    // antd Storybook 首次加载的 preview chunk 较大，冷启动时默认 5s 容易误判。
    timeout: 15_000,
  },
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
  // L3 测的是 `storybook:build` 的静态产物（即发布到 Pages 的东西），不再起
  // dev server；并且禁止复用已有服务，端口被占用时直接失败而不是静默跑错对象。
  webServer: createPreviewWebServer({ port: PORT, dir: 'storybook-static' }),
});
