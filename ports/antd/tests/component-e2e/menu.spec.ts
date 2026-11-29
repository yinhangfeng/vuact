// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件交互测试。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { test, expect } from '@playwright/test';

test('Menu manual story 渲染核心内容 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-menu--basic&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('menu-basic-story')).toContainText(
    'Navigation One'
  );
  await expect(page.getByTestId('menu-selected-state')).toContainText('mail');

  await page.getByText('Navigation Four - Link').click();
  await expect(page.getByTestId('menu-selected-state')).toContainText('alipay');
});

test('Menu inline 模式渲染分组和子菜单 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-menu--inline-groups&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('menu-inline-story')).toContainText(
    'Navigation One'
  );
  await expect(page.getByTestId('menu-inline-story')).toContainText('Option 1');
  await expect(page.getByTestId('menu-inline-story')).toContainText(
    'Option 12'
  );
});

test('Menu 支持模式、主题与收起切换 @e2e', async ({ page }) => {
  await page.goto(
    '/iframe.html?id=manual-menu--mode-theme-collapsed&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('menu-mode-state')).toContainText('inline');
  await expect(page.getByTestId('menu-theme-state')).toContainText('light');
  await expect(page.getByTestId('menu-collapsed-state')).toContainText(
    'expanded'
  );

  await page.getByRole('button', { name: 'Change Mode' }).click();
  await page.getByRole('button', { name: 'Change Theme' }).click();
  await page.getByRole('button', { name: 'Toggle Collapsed' }).click();

  await expect(page.getByTestId('menu-mode-state')).toContainText('vertical');
  await expect(page.getByTestId('menu-theme-state')).toContainText('dark');
  await expect(page.getByTestId('menu-collapsed-state')).toContainText(
    'collapsed'
  );
});
