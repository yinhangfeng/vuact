// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件交互测试。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { test, expect } from '@playwright/test';

test('Input manual story 渲染核心内容 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-input--basic&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('input-manual-story')).toBeVisible();
  await expect(page.getByTestId('input-story-marker')).toContainText(
    'Input manual coverage'
  );

  await expect(page.getByTestId('input-manual-story')).toHaveAttribute(
    'data-testid',
    'input-manual-story'
  );
});

test('Input size, controlled and addon stories 转写 upstream demo @e2e', async ({
  page,
}) => {
  await page.goto('/iframe.html?id=manual-input--size-variants&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('input-size-story')).toBeVisible();
  await expect(page.getByPlaceholder('large size')).toBeVisible();
  await expect(page.getByPlaceholder('default size')).toBeVisible();
  await expect(page.getByPlaceholder('small size')).toBeVisible();

  await page.goto(
    '/iframe.html?id=manual-input--controlled-value&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('input-controlled-story')).toBeVisible();
  await expect(page.getByTestId('input-controlled-state')).toContainText(
    'Hello world!'
  );
  await page.getByPlaceholder('input placeholder').fill('Vuact Input');
  await expect(page.getByTestId('input-controlled-state')).toContainText(
    'Vuact Input'
  );

  await page.goto(
    '/iframe.html?id=manual-input--addon-variants&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('input-addon-story')).toBeVisible();
  await expect(page.getByTestId('input-addon-story')).toContainText('http://');
  await expect(page.getByTestId('input-addon-story')).toContainText('.com');
  await expect(page.locator('input[value="mysite"]')).toHaveCount(3);
});
