// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件交互测试。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { test, expect } from '@playwright/test';

test('Popconfirm manual story 渲染核心内容 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-popconfirm--basic&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('popconfirm-basic-story')).toBeVisible();

  await page.getByRole('button', { name: 'Delete' }).click();
  await expect(page.getByText('Delete the task')).toBeVisible();
  await expect(
    page.getByText('Are you sure to delete this task?')
  ).toBeVisible();

  await page.getByRole('button', { name: 'No' }).click();
  await expect(page.getByTestId('popconfirm-action-state')).toContainText(
    'Click on No'
  );
});

test('Popconfirm 支持异步确认 loading 状态 @e2e', async ({ page }) => {
  await page.goto(
    '/iframe.html?id=manual-popconfirm--async-confirm&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await page
    .getByRole('button', { name: 'Open Popconfirm with async logic' })
    .click();
  await expect(
    page.getByRole('tooltip').getByText('Open Popconfirm with async logic')
  ).toBeVisible();

  await page.getByRole('button', { name: 'OK' }).click();
  await expect(page.getByTestId('popconfirm-loading-state')).toContainText(
    'loading'
  );
});

test('Popconfirm 支持条件触发 @e2e', async ({ page }) => {
  await page.goto(
    '/iframe.html?id=manual-popconfirm--conditional-trigger&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('popconfirm-condition-state')).toContainText(
    'direct'
  );

  await page.getByRole('button', { name: 'Delete a task' }).click();
  await expect(page.getByTestId('popconfirm-action-state')).toContainText(
    'Next step.'
  );
});
