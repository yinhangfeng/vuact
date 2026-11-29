// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件交互测试。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { test, expect } from '@playwright/test';

test('Col manual story 渲染核心内容 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-col--basic&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('col-manual-story')).toBeVisible();
  await expect(page.getByTestId('col-story-marker')).toContainText(
    'Col manual coverage'
  );

  await expect(page.getByTestId('col-manual-story')).toHaveAttribute(
    'data-testid',
    'col-manual-story'
  );
  await expect(page.getByTestId('col-manual-story')).toContainText('栅格列');
});

test('Col spans and gutter stories 转写 upstream grid demo @e2e', async ({
  page,
}) => {
  await page.goto('/iframe.html?id=manual-col--span-grid&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('col-span-grid-story')).toBeVisible();
  await expect(page.getByTestId('col-span-grid-story')).toContainText('col-24');
  await expect(page.getByTestId('col-span-grid-story')).toContainText('col-12');
  await expect(page.getByTestId('col-span-grid-story')).toContainText('col-6');

  await page.goto('/iframe.html?id=manual-col--gutter-grid&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('col-gutter-grid-story')).toBeVisible();
  await expect(page.getByTestId('col-gutter-grid-story')).toContainText(
    'Horizontal'
  );
  await expect(page.getByTestId('col-gutter-grid-story')).toContainText(
    'Vertical'
  );
});

test('Col offset and order stories 转写 upstream grid demo @e2e', async ({
  page,
}) => {
  await page.goto('/iframe.html?id=manual-col--offset-grid&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('col-offset-grid-story')).toBeVisible();
  await expect(page.getByTestId('col-offset-grid-story')).toContainText(
    'col-6 col-offset-6'
  );

  await page.goto('/iframe.html?id=manual-col--order-grid&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('col-order-grid-story')).toBeVisible();
  await expect(page.getByTestId('col-order-grid-story')).toContainText(
    '1 col-order-4'
  );
  await expect(page.getByTestId('col-order-grid-story')).toContainText(
    '4 col-order-1'
  );
});
