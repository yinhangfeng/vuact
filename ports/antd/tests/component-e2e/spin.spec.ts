// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件交互测试。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { test, expect } from '@playwright/test';

test('Spin Basic 展示默认加载图标 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-spin--basic&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('spin-basic-story')).toBeVisible();
  await expect(page.locator('.ant-spin')).toBeVisible();
});

test('Spin SizeVariants 展示三种尺寸 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-spin--size-variants&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('spin-size-story')).toBeVisible();
  await expect(page.locator('.ant-spin-sm')).toBeVisible();
  await expect(page.locator('.ant-spin')).toHaveCount(3);
  await expect(page.locator('.ant-spin-lg')).toBeVisible();
});

test('Spin NestedLoading 支持内容加载切换 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-spin--nested-loading&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('spin-nested-story')).toBeVisible();
  await expect(page.getByText('Alert message title')).toBeVisible();
  await expect(page.getByTestId('spin-loading-state')).toContainText('idle');

  await page.getByRole('button', { name: 'Toggle loading' }).click();
  await expect(page.getByTestId('spin-loading-state')).toContainText('loading');
  await expect(
    page.getByTestId('spin-nested-story').locator('.ant-spin')
  ).toBeVisible();
});
