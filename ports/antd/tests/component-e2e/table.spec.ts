// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件交互测试。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { test, expect } from '@playwright/test';

test('Table manual story 渲染核心内容 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-table--basic&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('table-manual-story')).toBeVisible();
  await expect(page.getByTestId('table-story-marker')).toContainText(
    'Table manual coverage'
  );

  await expect(page.getByTestId('table-manual-story')).toHaveAttribute(
    'data-testid',
    'table-manual-story'
  );
  await expect(page.getByTestId('table-manual-story')).toContainText('任务 A');
  await expect(page.getByText('名称')).toBeVisible();
  await expect(page.getByText('任务 A')).toBeVisible();
});

test('Table tags and actions story 转写 upstream basic demo @e2e', async ({
  page,
}) => {
  await page.goto(
    '/iframe.html?id=manual-table--tags-and-actions&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('table-tags-story')).toBeVisible();
  await expect(
    page.getByRole('cell', { name: 'John Brown', exact: true })
  ).toBeVisible();
  await expect(page.getByText('DEVELOPER')).toBeVisible();
  await expect(page.getByText('Invite John Brown')).toBeVisible();
});

test('Table row selection story 转写 upstream selection demo @e2e', async ({
  page,
}) => {
  await page.goto('/iframe.html?id=manual-table--row-selection&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('table-selection-story')).toBeVisible();
  await expect(page.getByRole('radio', { name: 'Checkbox' })).toBeChecked();
  await expect(page.getByText('Disabled User')).toBeVisible();

  await page.getByRole('radio', { name: 'radio' }).click();
  await expect(page.getByRole('radio', { name: 'radio' })).toBeChecked();
});
