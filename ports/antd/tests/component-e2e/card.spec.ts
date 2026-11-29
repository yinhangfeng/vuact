// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件交互测试。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { test, expect } from '@playwright/test';

test('Card manual story 渲染核心内容 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-card--basic&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('card-manual-story')).toBeVisible();
  await expect(page.getByTestId('card-story-marker')).toContainText(
    'Card manual coverage'
  );

  await expect(page.getByTestId('card-manual-story')).toHaveAttribute(
    'data-testid',
    'card-manual-story'
  );
});

test('Card size and inner stories 转写 upstream demo @e2e', async ({
  page,
}) => {
  await page.goto('/iframe.html?id=manual-card--size-variants&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('card-size-story')).toBeVisible();
  await expect(page.getByText('Default size card')).toBeVisible();
  await expect(page.getByText('Small size card')).toBeVisible();

  await page.goto('/iframe.html?id=manual-card--inner-cards&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('card-inner-story')).toBeVisible();
  await expect(page.getByText('Inner Card title').first()).toBeVisible();
  await expect(page.getByText('Inner Card content').first()).toBeVisible();
});

test('Card loading controls story 转写 upstream loading demo @e2e', async ({
  page,
}) => {
  await page.goto(
    '/iframe.html?id=manual-card--loading-controls&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('card-loading-story')).toBeVisible();
  await expect(page.getByTestId('card-loading-state')).toContainText('loading');

  await page.getByRole('switch').click();
  await expect(page.getByTestId('card-loading-state')).toContainText('loaded');
  await expect(page.getByText('This is the description').first()).toBeVisible();
});
