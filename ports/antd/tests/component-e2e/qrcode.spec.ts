// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件交互测试。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { test, expect } from '@playwright/test';

test('QRCode manual story 渲染核心内容 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-qrcode--basic&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('qrcode-basic-story')).toBeVisible();
  await expect(page.getByTestId('qrcode-value-state')).toContainText(
    'https://ant.design/'
  );

  await page.getByPlaceholder('-').fill('https://vuact.dev/');
  await expect(page.getByTestId('qrcode-value-state')).toContainText(
    'https://vuact.dev/'
  );
});

test('QRCode 支持自定义颜色 @e2e', async ({ page }) => {
  await page.goto(
    '/iframe.html?id=manual-qrcode--custom-colors&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('qrcode-color-story')).toContainText(
    'success color'
  );
  await expect(page.getByTestId('qrcode-color-story')).toContainText(
    'info layout'
  );
});

test('QRCode 可作为 Popover 内容使用 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-qrcode--popover-card&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await page.getByRole('button', { name: 'Hover me' }).hover();
  await expect(page.getByRole('tooltip')).toBeVisible();
  await expect(page.getByTestId('qrcode-popover-story')).toContainText(
    'Hover me'
  );
});
