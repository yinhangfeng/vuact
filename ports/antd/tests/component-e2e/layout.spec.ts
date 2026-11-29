// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件交互测试。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { test, expect } from '@playwright/test';

test('Layout manual story 渲染核心内容 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-layout--basic&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('layout-manual-story')).toBeVisible();
  await expect(page.getByTestId('layout-story-marker')).toContainText(
    'Layout manual coverage'
  );

  await expect(page.getByTestId('layout-manual-story')).toHaveAttribute(
    'data-testid',
    'layout-manual-story'
  );
});

test('Layout basic and collapsible stories 转写 upstream demo @e2e', async ({
  page,
}) => {
  await page.goto('/iframe.html?id=manual-layout--region-grid&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('layout-region-grid-story')).toBeVisible();
  await expect(page.getByTestId('layout-region-grid-story')).toContainText(
    'Header'
  );
  await expect(page.getByTestId('layout-region-grid-story')).toContainText(
    'Sider'
  );
  await expect(page.getByTestId('layout-region-grid-story')).toContainText(
    'Content'
  );
  await expect(page.getByTestId('layout-region-grid-story')).toContainText(
    'Footer'
  );

  await page.goto(
    '/iframe.html?id=manual-layout--collapsible-shell&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('layout-collapsible-story')).toBeVisible();
  await expect(page.getByTestId('layout-collapsed-state')).toContainText(
    'expanded'
  );
  await page.getByRole('button', { name: 'Toggle sider' }).click();
  await expect(page.getByTestId('layout-collapsed-state')).toContainText(
    'collapsed'
  );
});
