// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件交互测试。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { test, expect } from '@playwright/test';

test('ColorPicker manual story 渲染核心内容 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-colorpicker--basic&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('color-picker-manual-story')).toBeVisible();
  await expect(page.getByTestId('color-picker-story-marker')).toContainText(
    'ColorPicker manual coverage'
  );

  await expect(page.getByTestId('color-picker-manual-story')).toHaveAttribute(
    'data-testid',
    'color-picker-manual-story'
  );
});

test('ColorPicker size and disabled stories 转写 upstream demo @e2e', async ({
  page,
}) => {
  await page.goto(
    '/iframe.html?id=manual-colorpicker--size-variants&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('color-picker-size-story')).toBeVisible();
  await expect(page.getByTestId('color-picker-size-story')).toContainText(
    'small'
  );
  await expect(page.getByTestId('color-picker-size-story')).toContainText(
    'large'
  );
  await expect(page.getByTestId('color-picker-size-story')).toContainText(
    '#1677FF'
  );

  await page.goto(
    '/iframe.html?id=manual-colorpicker--disabled-state&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('color-picker-disabled-story')).toBeVisible();
  await expect(page.getByTestId('color-picker-disabled-story')).toContainText(
    'disabled'
  );
});

test('ColorPicker controlled and allowClear stories 转写 upstream demo @e2e', async ({
  page,
}) => {
  await page.goto(
    '/iframe.html?id=manual-colorpicker--controlled-color&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('color-picker-controlled-story')).toBeVisible();
  await expect(page.getByTestId('color-picker-controlled-value')).toContainText(
    '#1677ff'
  );

  await page.getByRole('button', { name: 'Set red' }).click();
  await expect(page.getByTestId('color-picker-controlled-value')).toContainText(
    '#ff4d4f'
  );

  await page.goto(
    '/iframe.html?id=manual-colorpicker--allow-clear&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(
    page.getByTestId('color-picker-allow-clear-story')
  ).toBeVisible();
  await expect(
    page.getByTestId('color-picker-allow-clear-story')
  ).toContainText('allowClear');
});
