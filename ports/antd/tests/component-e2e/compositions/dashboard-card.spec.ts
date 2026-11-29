import { test, expect } from '@playwright/test';

test('DashboardCard 组合用例渲染统计/进度/标签 @e2e', async ({ page }) => {
  await page.goto(
    '/iframe.html?id=manual-compositions-dashboardcard--basic&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  const root = page.getByTestId('dashboard-card-composition');
  await expect(root).toBeVisible();

  await expect(root.locator('.ant-card-head-title')).toContainText('销售概览');
  await expect(root.locator('.ant-tag')).toContainText('健康');
  await expect(root.getByText('成交额')).toBeVisible();
  await expect(root.getByText('订单数')).toBeVisible();
  // Progress 双进度条
  await expect(root.locator('.ant-progress')).toHaveCount(2);
});
