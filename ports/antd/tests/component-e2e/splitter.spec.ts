// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件交互测试。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { test, expect } from '@playwright/test';

test('Splitter SizePanels 展示基础双面板 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-splitter--basic&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('splitter-basic-story')).toBeVisible();
  await expect(page.getByText('First')).toBeVisible();
  await expect(page.getByText('Second')).toBeVisible();
  await expect(page.locator('.ant-splitter')).toBeVisible();
});

test('Splitter Collapsible 展示横向和纵向可折叠布局 @e2e', async ({ page }) => {
  await page.goto(
    '/iframe.html?id=manual-splitter--collapsible&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('splitter-collapsible-story')).toBeVisible();
  await expect(page.getByTestId('splitter-motion-state')).toContainText(
    'motion: on'
  );
  await expect(page.locator('.ant-splitter')).toHaveCount(2);
  await expect(page.getByText('Vertical First')).toBeVisible();
});

test('Splitter CollapsibleIcon 展示图标显示模式 @e2e', async ({ page }) => {
  await page.goto(
    '/iframe.html?id=manual-splitter--collapsible-icon&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('splitter-icon-story')).toBeVisible();
  await expect(page.getByTestId('splitter-icon-state')).toContainText('True');
  await page.getByRole('button', { name: 'Auto' }).click();
  await expect(page.getByTestId('splitter-icon-state')).toContainText('Auto');
  await expect(page.getByText('Third')).toBeVisible();
});
