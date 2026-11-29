// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件交互测试。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { test, expect } from '@playwright/test';

test('Cascader manual story 渲染核心内容 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-cascader--basic&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('cascader-manual-story')).toBeVisible();
  await expect(page.getByTestId('cascader-story-marker')).toContainText(
    'Cascader manual coverage'
  );

  await expect(page.getByTestId('cascader-manual-story')).toHaveAttribute(
    'data-testid',
    'cascader-manual-story'
  );
});

test('Cascader options and size stories 转写 upstream demo @e2e', async ({
  page,
}) => {
  await page.goto(
    '/iframe.html?id=manual-cascader--options-tree&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('cascader-options-story')).toBeVisible();
  await expect(page.getByText('Please select')).toBeVisible();
  await expect(page.getByTestId('cascader-options-summary')).toContainText(
    'Zhejiang / Hangzhou / West Lake'
  );

  await page.goto(
    '/iframe.html?id=manual-cascader--size-variants&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('cascader-size-story')).toBeVisible();
  await expect(page.getByTestId('cascader-size-story')).toContainText('large');
  await expect(page.getByTestId('cascader-size-story')).toContainText('small');
});

test('Cascader default and change-on-select stories 转写 upstream value demo @e2e', async ({
  page,
}) => {
  await page.goto(
    '/iframe.html?id=manual-cascader--default-value&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('cascader-default-story')).toBeVisible();
  await expect(page.getByTestId('cascader-default-story')).toContainText(
    'West Lake'
  );

  await page.goto(
    '/iframe.html?id=manual-cascader--change-on-select&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('cascader-change-story')).toBeVisible();
  await expect(page.getByTestId('cascader-change-story')).toContainText(
    'changeOnSelect enabled'
  );
});
