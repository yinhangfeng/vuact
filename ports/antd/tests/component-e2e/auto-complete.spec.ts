// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件交互测试。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { test, expect } from '@playwright/test';

test('AutoComplete manual story 渲染核心内容 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-autocomplete--basic&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('auto-complete-manual-story')).toBeVisible();
  await expect(page.getByTestId('auto-complete-story-marker')).toContainText(
    'AutoComplete manual coverage'
  );

  await expect(page.getByTestId('auto-complete-manual-story')).toHaveAttribute(
    'data-testid',
    'auto-complete-manual-story'
  );
});

test('AutoComplete dynamic options story 转写 upstream basic demo @e2e', async ({
  page,
}) => {
  await page.goto(
    '/iframe.html?id=manual-autocomplete--dynamic-options&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('auto-complete-dynamic-story')).toBeVisible();
  await expect(page.getByText('input here')).toBeVisible();
  await expect(page.getByText('control mode')).toBeVisible();
  await expect(page.getByRole('combobox')).toHaveCount(2);

  await page.getByRole('combobox').nth(1).fill('ab');
  await expect(
    page.getByTestId('auto-complete-controlled-value')
  ).toContainText('ab');
});

test('AutoComplete allowClear and sizes stories 转写 upstream demo @e2e', async ({
  page,
}) => {
  await page.goto(
    '/iframe.html?id=manual-autocomplete--allow-clear-options&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(
    page.getByTestId('auto-complete-allow-clear-story')
  ).toBeVisible();
  await expect(page.getByText('UnClearable')).toBeVisible();
  await expect(page.getByText('Customized clear icon')).toBeVisible();
  await expect(page.getByRole('combobox')).toHaveCount(2);

  await page.goto(
    '/iframe.html?id=manual-autocomplete--select-size-pairs&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('auto-complete-size-story')).toBeVisible();
  await expect(page.getByTestId('auto-complete-size-story')).toContainText(
    'small'
  );
  await expect(page.locator('input[value="centered"]').first()).toBeVisible();
});
