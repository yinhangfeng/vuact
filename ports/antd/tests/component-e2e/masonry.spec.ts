// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件交互测试。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { test, expect } from '@playwright/test';

test('Masonry manual story 渲染核心内容 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-masonry--basic&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('masonry-basic-story')).toContainText('Item 1');
  await expect(page.getByTestId('masonry-basic-story')).toContainText(
    "I'm Special"
  );
});

test('Masonry 支持动态增删瀑布流项目 @e2e', async ({ page }) => {
  await page.goto(
    '/iframe.html?id=manual-masonry--dynamic-items&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('masonry-dynamic-count')).toContainText('15');

  await page.getByRole('button', { name: 'Add Item' }).click();
  await expect(page.getByTestId('masonry-dynamic-count')).toContainText('16');

  await page.getByRole('button', { name: 'Remove 1', exact: true }).click();
  await expect(page.getByTestId('masonry-dynamic-count')).toContainText('15');
});

test('Masonry 响应式列配置渲染核心卡片 @e2e', async ({ page }) => {
  await page.goto(
    '/iframe.html?id=manual-masonry--responsive-columns&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('masonry-responsive-story')).toContainText(
    'Card 1'
  );
  await expect(page.getByTestId('masonry-responsive-story')).toContainText(
    'Card 15'
  );
});
