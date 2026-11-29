// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件交互测试。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { test, expect } from '@playwright/test';

test('Rate manual story 渲染核心内容 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-rate--basic&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('rate-basic-story')).toBeVisible();
  await expect(page.getByTestId('rate-value-state')).toContainText('0');

  await page.locator('.ant-rate-star').nth(2).click();
  await expect(page.getByTestId('rate-value-state')).toContainText('3');
});

test('Rate 展示不同尺寸 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-rate--size-variants&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('rate-size-story')).toContainText('large');
  await expect(page.getByTestId('rate-size-story')).toContainText('default');
  await expect(page.getByTestId('rate-size-story')).toContainText('small');
});

test('Rate 支持禁用默认值 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-rate--disabled-value&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('rate-disabled-story')).toContainText(
    'Disabled value: 2'
  );
});
