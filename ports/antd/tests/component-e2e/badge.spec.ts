// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件交互测试。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { test, expect } from '@playwright/test';

test('Badge manual story 渲染核心内容 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-badge--basic&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('badge-manual-story')).toBeVisible();
  await expect(page.getByTestId('badge-story-marker')).toContainText(
    'Badge manual coverage'
  );

  await expect(page.getByTestId('badge-manual-story')).toHaveAttribute(
    'data-testid',
    'badge-manual-story'
  );
  await expect(page.getByTestId('badge-manual-story')).toContainText('消息');
});

test('Badge count and size stories 转写 upstream 展示 demo @e2e', async ({
  page,
}) => {
  await page.goto(
    '/iframe.html?id=manual-badge--count-variants&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('badge-count-story')).toBeVisible();
  await expect(page.getByText('5')).toBeVisible();
  await expect(page.getByText('0')).toBeVisible();
  await expect(page.getByText('clock alert')).toBeVisible();

  await page.goto('/iframe.html?id=manual-badge--size-variants&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('badge-size-story')).toBeVisible();
  await expect(page.getByTestId('badge-size-story')).toContainText('medium');
  await expect(page.getByTestId('badge-size-story')).toContainText('small');
});

test('Badge dynamic controls story 转写 upstream change demo @e2e', async ({
  page,
}) => {
  await page.goto(
    '/iframe.html?id=manual-badge--dynamic-controls&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('badge-dynamic-story')).toBeVisible();
  await expect(page.getByTestId('badge-current-count')).toContainText('5');

  await page.getByRole('button', { name: 'increase' }).click();
  await expect(page.getByTestId('badge-current-count')).toContainText('6');

  await page.getByRole('button', { name: 'decline' }).click();
  await expect(page.getByTestId('badge-current-count')).toContainText('5');

  await page.getByRole('switch').click();
  await expect(page.getByTestId('badge-dot-state')).toContainText('hidden');
});
