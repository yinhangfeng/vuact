// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件交互测试。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { test, expect } from '@playwright/test';

test('Tooltip Basic story 鼠标悬停显示提示文本 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-tooltip--basic&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  const root = page.getByTestId('tooltip-basic-story');
  await expect(root).toBeVisible();
  const target = root.getByText('Tooltip will show on mouse enter.');
  await expect(target).toBeVisible();
  await target.hover();
  await expect(page.getByRole('tooltip').first()).toContainText('prompt text');
});

test('Tooltip ArrowControls story 默认 open 显示两个 placement 提示 @e2e', async ({
  page,
}) => {
  await page.goto(
    '/iframe.html?id=manual-tooltip--arrow-controls&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  const root = page.getByTestId('tooltip-arrow-controls-story');
  await expect(root).toBeVisible();
  await expect(root.getByRole('button', { name: 'Align edge' })).toBeVisible();
  await expect(
    root.getByRole('button', { name: 'Arrow points to center' })
  ).toBeVisible();
  await expect(
    page.getByRole('tooltip').filter({ hasText: 'Edge tooltip' })
  ).toHaveCount(1);
  await expect(
    page.getByRole('tooltip').filter({ hasText: 'Center tooltip' })
  ).toHaveCount(1);
});

test('Tooltip ToggleDisabled story 点击切换启用/禁用提示 @e2e', async ({
  page,
}) => {
  await page.goto(
    '/iframe.html?id=manual-tooltip--toggle-disabled&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  const root = page.getByTestId('tooltip-toggle-disabled-story');
  await expect(root).toBeVisible();
  const toggle = root.getByRole('button', { name: /Enable|Disable/ });
  await expect(toggle).toHaveText('Enable');
  await toggle.click();
  await expect(toggle).toHaveText('Disable');
  await toggle.hover();
  await expect(page.getByRole('tooltip').first()).toContainText('prompt text');
});
