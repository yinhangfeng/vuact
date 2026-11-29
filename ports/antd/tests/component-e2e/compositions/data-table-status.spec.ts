import { test, expect } from '@playwright/test';

test('DataTableStatus 组合用例渲染 Tag/Badge/Dropdown @e2e', async ({
  page,
}) => {
  await page.goto(
    '/iframe.html?id=manual-compositions-datatablestatus--basic&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  const root = page.getByTestId('data-table-status-composition');
  await expect(root).toBeVisible();

  // 表格渲染 Tag
  await expect(root.locator('.ant-tag').first()).toContainText('PROCESSING');
  // Badge 数量
  await expect(root.locator('.ant-badge-count')).toHaveCount(3);
  // Pagination 渲染
  await expect(root.locator('.ant-pagination')).toBeVisible();

  // 点击行操作 Dropdown
  await root.getByRole('button', { name: 'Actions' }).first().click();
  await page.getByRole('menuitem', { name: 'View' }).first().click();
  await expect(page.getByTestId('data-table-status-action')).toContainText(
    '回归测试:view'
  );
});
