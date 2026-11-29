// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件交互测试。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { test, expect } from '@playwright/test';

test('Pagination manual story 渲染核心内容 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-pagination--basic&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('pagination-basic-story')).toBeVisible();
  await expect(page.getByTestId('pagination-current-state')).toContainText('1');

  await page.getByTitle('2').click();
  await expect(page.getByTestId('pagination-current-state')).toContainText('2');
});

test('Pagination 支持不同对齐方式 @e2e', async ({ page }) => {
  await page.goto(
    '/iframe.html?id=manual-pagination--align-variants&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('pagination-align-story')).toContainText(
    'start'
  );
  await expect(page.getByTestId('pagination-align-story')).toContainText(
    'center'
  );
  await expect(page.getByTestId('pagination-align-story')).toContainText('end');
});

test('Pagination 支持页大小与快速跳转展示 @e2e', async ({ page }) => {
  await page.goto(
    '/iframe.html?id=manual-pagination--changer-and-jumper&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('pagination-total-story')).toContainText(
    'Total 85 items'
  );
  await expect(page.getByText('Go to')).toBeVisible();
});
