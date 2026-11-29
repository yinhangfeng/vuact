// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件交互测试。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { test, expect } from '@playwright/test';

test('TimePicker Basic story 渲染 placeholder 输入框 @e2e', async ({
  page,
}) => {
  await page.goto('/iframe.html?id=manual-timepicker--basic&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  const root = page.getByTestId('time-picker-basic-story');
  await expect(root).toBeVisible();
  const input = root.locator('input').first();
  await expect(input).toHaveAttribute('placeholder', 'Select time');
});

test('TimePicker SizeVariants story 渲染 large/medium/small 三种尺寸 @e2e', async ({
  page,
}) => {
  await page.goto(
    '/iframe.html?id=manual-timepicker--size-variants&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  const root = page.getByTestId('time-picker-size-story');
  await expect(root).toBeVisible();
  await expect(root.locator('.ant-picker-large')).toHaveCount(1);
  await expect(root.locator('.ant-picker-small')).toHaveCount(1);
  await expect(root.locator('.ant-picker')).toHaveCount(3);
});

test('TimePicker DisabledStates story 渲染禁用 picker @e2e', async ({
  page,
}) => {
  await page.goto(
    '/iframe.html?id=manual-timepicker--disabled-states&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  const root = page.getByTestId('time-picker-disabled-story');
  await expect(root).toBeVisible();
  await expect(root.locator('.ant-picker-disabled')).toHaveCount(1);
  const input = root.locator('input').first();
  await expect(input).toBeDisabled();
});
