// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件交互测试。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { test, expect } from '@playwright/test';

test('Dropdown manual story 渲染核心内容 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-dropdown--basic&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('dropdown-manual-story')).toBeVisible();
  await expect(page.getByTestId('dropdown-story-marker')).toContainText(
    'Dropdown manual coverage'
  );

  await expect(page.getByTestId('dropdown-manual-story')).toHaveAttribute(
    'data-testid',
    'dropdown-manual-story'
  );
});

test('Dropdown basic menu story 转写 upstream demo @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-dropdown--menu-items&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('dropdown-menu-story')).toBeVisible();
  await page.getByRole('button', { name: 'Hover me' }).click();
  await expect(page.getByText('1st menu item')).toBeVisible();
  await expect(page.getByText('a danger item')).toBeVisible();
});

test('Dropdown arrow placements story 转写 upstream demo @e2e', async ({
  page,
}) => {
  await page.goto(
    '/iframe.html?id=manual-dropdown--arrow-placements&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('dropdown-arrow-story')).toBeVisible();
  await expect(page.getByRole('button', { name: 'bottomLeft' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'topRight' })).toBeVisible();

  await page.getByRole('button', { name: 'bottom', exact: true }).click();
  await expect(page.getByText('1st menu item')).toBeVisible();
});

test('Dropdown controlled open story 转写 upstream demo @e2e', async ({
  page,
}) => {
  await page.goto(
    '/iframe.html?id=manual-dropdown--controlled-open&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('dropdown-controlled-story')).toBeVisible();
  await expect(page.getByTestId('dropdown-open-state')).toContainText('closed');

  await page.getByRole('button', { name: 'Toggle Dropdown' }).click();
  await expect(page.getByTestId('dropdown-open-state')).toContainText('open');
});
