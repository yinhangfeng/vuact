// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件交互测试。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { test, expect } from '@playwright/test';

test('Drawer manual story 渲染核心内容 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-drawer--basic&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('drawer-manual-story')).toBeVisible();
  await expect(page.getByTestId('drawer-story-marker')).toContainText(
    'Drawer manual coverage'
  );

  await expect(page.getByTestId('drawer-manual-story')).toHaveAttribute(
    'data-testid',
    'drawer-manual-story'
  );
});

test('Drawer open and close story 转写 upstream demo @e2e', async ({
  page,
}) => {
  await page.goto(
    '/iframe.html?id=manual-drawer--controlled-open&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('drawer-controlled-story')).toBeVisible();
  await expect(page.getByTestId('drawer-open-state')).toContainText('closed');

  await page.getByRole('button', { name: 'Open' }).click();
  await expect(page.getByTestId('drawer-open-state')).toContainText('open');
  await expect(page.getByText('Basic Drawer')).toBeVisible();

  await page.getByRole('button', { name: 'Close Drawer' }).click();
  await expect(page.getByTestId('drawer-open-state')).toContainText('closed');
});

test('Drawer size and closable placement stories 转写 upstream demo @e2e', async ({
  page,
}) => {
  await page.goto(
    '/iframe.html?id=manual-drawer--size-variants&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('drawer-size-story')).toBeVisible();
  await expect(page.getByTestId('drawer-size-state')).toContainText('default');

  await page.getByRole('button', { name: 'large' }).click();
  await expect(page.getByTestId('drawer-size-state')).toContainText('large');
  await page.getByRole('button', { name: 'Open Drawer' }).click();
  await expect(page.getByText('large Drawer')).toBeVisible();
  await page.getByRole('button', { name: 'Close Size Drawer' }).click();

  await page.goto(
    '/iframe.html?id=manual-drawer--closable-placement&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('drawer-closable-story')).toBeVisible();
  await page.getByRole('button', { name: 'Open Closable Drawer' }).click();
  await expect(page.getByText('Drawer Closable Placement')).toBeVisible();
  await expect(
    page.getByText('Take a look at the top-right corner...')
  ).toBeVisible();
});
