// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件交互测试。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { test, expect } from '@playwright/test';

test('Anchor manual story 渲染核心内容 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-anchor--basic&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('anchor-manual-story')).toBeVisible();
  await expect(page.getByTestId('anchor-story-marker')).toContainText(
    'Anchor manual coverage'
  );

  await expect(page.getByTestId('anchor-manual-story')).toHaveAttribute(
    'data-testid',
    'anchor-manual-story'
  );
});

test('Anchor section links story 转写 upstream basic demo @e2e', async ({
  page,
}) => {
  await page.goto(
    '/iframe.html?id=manual-anchor--section-links&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('anchor-section-story')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Part 1' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Part 2' })).toBeVisible();
  await expect(page.getByTestId('anchor-part-3')).toContainText(
    'Part 3 section'
  );
});

test('Anchor horizontal and static stories 转写 upstream 方向与嵌套 demo @e2e', async ({
  page,
}) => {
  await page.goto(
    '/iframe.html?id=manual-anchor--horizontal-links&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('anchor-horizontal-story')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Part 1' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Part 3' })).toBeVisible();

  await page.goto(
    '/iframe.html?id=manual-anchor--static-nested-links&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('anchor-static-story')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Basic demo' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Anchor Props' })).toBeVisible();
});
