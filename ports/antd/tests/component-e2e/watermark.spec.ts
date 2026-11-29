// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件交互测试。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { test, expect } from '@playwright/test';

test('Watermark Basic story 渲染单行水印 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-watermark--basic&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  const root = page.getByTestId('watermark-basic-story');
  await expect(root).toBeVisible();
  // Watermark 包裹元素渲染容器，背景图通过子 div 注入
  await expect(root.locator('div').first()).toBeVisible();
});

test('Watermark MultiLine story 渲染多行水印 @e2e', async ({ page }) => {
  await page.goto(
    '/iframe.html?id=manual-watermark--multi-line&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  const root = page.getByTestId('watermark-multi-line-story');
  await expect(root).toBeVisible();
  await expect(root.locator('div').first()).toBeVisible();
});

test('Watermark Image story 渲染包裹内容 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-watermark--image&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  const root = page.getByTestId('watermark-image-story');
  await expect(root).toBeVisible();
  await expect(
    root.getByText('Vuact Watermark wraps any content')
  ).toBeVisible();
});
