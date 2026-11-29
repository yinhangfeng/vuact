// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件交互测试。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { test, expect } from '@playwright/test';

test('FloatButton manual story 渲染核心内容 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-floatbutton--basic&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('float-button-manual-story')).toBeVisible();
  await expect(page.getByTestId('float-button-story-marker')).toContainText(
    'FloatButton manual coverage'
  );

  await expect(page.getByTestId('float-button-manual-story')).toHaveAttribute(
    'data-testid',
    'float-button-manual-story'
  );
});

test('FloatButton type and shape stories 转写 upstream demo @e2e', async ({
  page,
}) => {
  await page.goto(
    '/iframe.html?id=manual-floatbutton--type-variants&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('float-button-type-story')).toBeVisible();
  await expect(page.getByTestId('float-button-type-story')).toContainText(
    'primary'
  );
  await expect(page.getByTestId('float-button-type-story')).toContainText(
    'default'
  );

  await page.goto(
    '/iframe.html?id=manual-floatbutton--shape-variants&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('float-button-shape-story')).toBeVisible();
  await expect(page.getByTestId('float-button-shape-story')).toContainText(
    'circle'
  );
  await expect(page.getByTestId('float-button-shape-story')).toContainText(
    'square'
  );
});

test('FloatButton tooltip and badge stories 转写 upstream demo @e2e', async ({
  page,
}) => {
  await page.goto(
    '/iframe.html?id=manual-floatbutton--tooltip-variants&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('float-button-tooltip-story')).toBeVisible();
  await expect(page.getByTestId('float-button-tooltip-story')).toContainText(
    'Documents'
  );

  await page.goto(
    '/iframe.html?id=manual-floatbutton--badge-variants&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('float-button-badge-story')).toBeVisible();
  await expect(page.getByTestId('float-button-badge-story')).toContainText(
    'dot'
  );
  await expect(page.getByTestId('float-button-badge-story')).toContainText('5');
});
