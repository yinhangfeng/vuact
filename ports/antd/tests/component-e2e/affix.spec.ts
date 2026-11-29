// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件交互测试。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { test, expect } from '@playwright/test';

test('Affix manual story 渲染核心内容 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-affix--basic&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('affix-manual-story')).toBeVisible();
  await expect(page.getByTestId('affix-story-marker')).toContainText(
    'Affix manual coverage'
  );

  await expect(page.getByTestId('affix-manual-story')).toHaveAttribute(
    'data-testid',
    'affix-manual-story'
  );
});

test('Affix offset controls story 转写 upstream basic demo @e2e', async ({
  page,
}) => {
  await page.goto(
    '/iframe.html?id=manual-affix--offset-controls&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('affix-offset-story')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Affix top' })).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Affix bottom' })
  ).toBeVisible();
  await expect(page.getByTestId('affix-top-offset')).toContainText('100');

  await page.getByRole('button', { name: 'Increase top offset' }).click();
  await expect(page.getByTestId('affix-top-offset')).toContainText('110');
});

test('Affix onChange story 转写 upstream on-change demo @e2e', async ({
  page,
}) => {
  await page.goto(
    '/iframe.html?id=manual-affix--on-change-status&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('affix-on-change-story')).toBeVisible();
  await expect(
    page.getByRole('button', { name: '120px to affix top' })
  ).toBeVisible();
  await expect(page.getByTestId('affix-change-state')).toContainText('affixed');
});
