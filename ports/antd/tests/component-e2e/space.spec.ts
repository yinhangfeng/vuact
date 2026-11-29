// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件交互测试。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { test, expect } from '@playwright/test';

test('Space Basic 展示按钮与确认入口组合 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-space--basic&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('space-basic-story')).toBeVisible();
  await expect(page.getByText('Space')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Button' })).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Click to Upload' })
  ).toBeVisible();
  await expect(page.getByRole('button', { name: 'Confirm' })).toBeVisible();
});

test('Space SizeControls 支持尺寸切换 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-space--size-controls&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('space-size-story')).toBeVisible();
  await expect(page.getByTestId('space-size-state')).toContainText('small');

  await page.getByRole('button', { name: 'large' }).click();
  await expect(page.getByTestId('space-size-state')).toContainText('large');
  await expect(page.getByRole('button', { name: 'Primary' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Link' })).toBeVisible();
});

test('Space AlignVariants 展示对齐方式 @e2e', async ({ page }) => {
  await page.goto(
    '/iframe.html?id=manual-space--align-variants&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('space-align-story')).toBeVisible();
  await expect(page.getByTestId('space-align-story')).toContainText('center');
  await expect(page.getByTestId('space-align-story')).toContainText('start');
  await expect(page.getByTestId('space-align-story')).toContainText('end');
  await expect(page.getByTestId('space-align-story')).toContainText('baseline');
});
