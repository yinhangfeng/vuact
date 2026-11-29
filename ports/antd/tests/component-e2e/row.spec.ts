// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件交互测试。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { test, expect } from '@playwright/test';

test('Row Basic 展示 24 栅格拆分 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-row--basic&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('row-basic-story')).toBeVisible();
  await expect(page.getByTestId('row-basic-story')).toContainText('col-24');
  await expect(page.getByTestId('row-basic-story')).toContainText('col-12');
  await expect(page.getByTestId('row-basic-story')).toContainText('col-8');
  await expect(page.getByTestId('row-basic-story')).toContainText('col-6');
});

test('Row Alignments 展示不同 justify 与 align 组合 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-row--alignments&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('row-alignments-story')).toBeVisible();
  await expect(page.getByText('Align Top')).toBeVisible();
  await expect(page.getByText('Align Middle')).toBeVisible();
  await expect(page.getByText('Align Bottom')).toBeVisible();
  await expect(page.locator('.ant-row')).toHaveCount(3);
});

test('Row OrderedColumns 展示 order 排列语义 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-row--ordered-columns&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('row-ordered-story')).toBeVisible();
  await expect(page.getByText('1 col-order-4')).toBeVisible();
  await expect(page.getByText('4 col-order-1')).toBeVisible();
  await expect(page.locator('.ant-col').first()).toHaveCSS('order', '4');
});
