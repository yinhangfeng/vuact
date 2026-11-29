// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件交互测试。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { test, expect } from '@playwright/test';

test('Button manual story 渲染核心内容 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-button--basic&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('button-manual-story')).toBeVisible();
  await expect(page.getByTestId('button-story-marker')).toContainText(
    'Button manual coverage'
  );

  await expect(page.getByTestId('button-manual-story')).toHaveAttribute(
    'data-testid',
    'button-manual-story'
  );
  await expect(page.getByTestId('button-manual-story')).toContainText(
    '提交订单'
  );
});

test('Button variants story 转写 upstream basic demo @e2e', async ({
  page,
}) => {
  await page.goto('/iframe.html?id=manual-button--variants&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('button-variants-story')).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Primary Button' })
  ).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Dashed Button' })
  ).toBeVisible();
  await expect(page.getByRole('button', { name: 'Link Button' })).toBeVisible();
});

test('Button loading and block stories 转写 upstream 状态 demo @e2e', async ({
  page,
}) => {
  await page.goto(
    '/iframe.html?id=manual-button--loading-state&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('button-loading-story')).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Loading' }).first()
  ).toBeVisible();
  await expect(page.getByRole('button', { name: 'Icon Start' })).toBeVisible();

  await page.goto(
    '/iframe.html?id=manual-button--block-buttons&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('button-block-story')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Primary' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'disabled' })).toBeDisabled();
});
