// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件交互测试。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { test, expect } from '@playwright/test';

test('Divider manual story 渲染核心内容 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-divider--basic&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('divider-manual-story')).toBeVisible();
  await expect(page.getByTestId('divider-story-marker')).toContainText(
    'Divider manual coverage'
  );

  await expect(page.getByTestId('divider-manual-story')).toHaveAttribute(
    'data-testid',
    'divider-manual-story'
  );
});

test('Divider horizontal and size stories 转写 upstream demo @e2e', async ({
  page,
}) => {
  await page.goto(
    '/iframe.html?id=manual-divider--horizontal-separators&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('divider-horizontal-story')).toBeVisible();
  await expect(page.getByTestId('divider-horizontal-story')).toContainText(
    'Lorem ipsum dolor sit amet'
  );

  await page.goto(
    '/iframe.html?id=manual-divider--size-variants&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('divider-size-story')).toBeVisible();
  await expect(page.getByTestId('divider-size-story')).toContainText('small');
  await expect(page.getByTestId('divider-size-story')).toContainText('large');
});

test('Divider customized style story 转写 upstream demo @e2e', async ({
  page,
}) => {
  await page.goto(
    '/iframe.html?id=manual-divider--customized-style&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('divider-custom-style-story')).toBeVisible();
  await expect(page.getByTestId('divider-custom-style-story')).toContainText(
    'Text'
  );
  await expect(page.getByTestId('divider-custom-style-story')).toContainText(
    'vertical'
  );
});
