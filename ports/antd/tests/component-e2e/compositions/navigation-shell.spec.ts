import { test, expect } from '@playwright/test';

test('NavigationShell 组合用例渲染并切换 Menu @e2e', async ({ page }) => {
  await page.goto(
    '/iframe.html?id=manual-compositions-navigationshell--basic&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  const root = page.getByTestId('navigation-shell-composition');
  await expect(root).toBeVisible();

  // Breadcrumb 渲染
  await expect(root.locator('.ant-breadcrumb')).toContainText('首页');
  await expect(root.locator('.ant-breadcrumb')).toContainText('仪表盘');

  // 默认选中 dashboard
  await expect(page.getByTestId('navigation-shell-state')).toContainText(
    'selected: dashboard'
  );

  // 点击订单菜单
  await root
    .locator('.ant-menu-item')
    .filter({ hasText: '订单' })
    .first()
    .click();
  await expect(page.getByTestId('navigation-shell-state')).toContainText(
    'selected: orders'
  );
});
