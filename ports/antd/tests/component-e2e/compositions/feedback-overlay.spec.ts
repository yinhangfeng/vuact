import { test, expect } from '@playwright/test';

test('FeedbackOverlay 组合用例渲染 Alert + Modal + Drawer + Popconfirm @e2e', async ({
  page,
}) => {
  await page.goto(
    '/iframe.html?id=manual-compositions-feedbackoverlay--basic&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  const root = page.getByTestId('feedback-overlay-composition');
  await expect(root).toBeVisible();

  // Alert 渲染
  await expect(root.locator('.ant-alert-info')).toContainText('有 1 条新通知');

  // 打开 Modal -> 显示 Result
  await root.getByRole('button', { name: 'Open Modal' }).click();
  await expect(
    page.locator('.ant-modal-title').filter({ hasText: 'Modal Title' })
  ).toBeVisible();
  await expect(page.locator('.ant-result-title')).toContainText('操作已完成');
  // 关闭 Modal
  await page.locator('.ant-modal-close').click();

  // 打开 Drawer
  await root.getByRole('button', { name: 'Open Drawer' }).click();
  await expect(
    page.locator('.ant-drawer-title').filter({ hasText: 'Drawer Title' })
  ).toBeVisible();
  // 关闭 Drawer
  await page.locator('.ant-drawer-close').click();

  // Popconfirm 确认
  await root.getByRole('button', { name: 'Delete' }).click();
  await page.getByRole('button', { name: 'Yes' }).click();
  await expect(page.getByTestId('feedback-overlay-state')).toContainText(
    'confirmed: true'
  );
});
