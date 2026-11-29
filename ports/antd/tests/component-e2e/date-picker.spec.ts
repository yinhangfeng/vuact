// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件交互测试。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { test, expect } from '@playwright/test';

test('DatePicker manual story 渲染核心内容 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-datepicker--basic&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('date-picker-manual-story')).toBeVisible();
  await expect(page.getByTestId('date-picker-story-marker')).toContainText(
    'DatePicker manual coverage'
  );

  await expect(page.getByTestId('date-picker-manual-story')).toHaveAttribute(
    'data-testid',
    'date-picker-manual-story'
  );
});

test('DatePicker picker modes and size stories 转写 upstream demo @e2e', async ({
  page,
}) => {
  await page.goto(
    '/iframe.html?id=manual-datepicker--picker-modes&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('date-picker-modes-story')).toBeVisible();
  await expect(page.getByTestId('date-picker-modes-story')).toContainText(
    'week'
  );
  await expect(page.getByTestId('date-picker-modes-story')).toContainText(
    'quarter'
  );
  await expect(page.getByTestId('date-picker-modes-story')).toContainText(
    'year'
  );

  await page.goto(
    '/iframe.html?id=manual-datepicker--size-variants&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('date-picker-size-story')).toBeVisible();
  await expect(page.getByTestId('date-picker-size-state')).toContainText(
    'medium'
  );

  await page.getByRole('button', { name: 'Large' }).click();
  await expect(page.getByTestId('date-picker-size-state')).toContainText(
    'large'
  );
});

test('DatePicker disabled story 转写 upstream demo @e2e', async ({ page }) => {
  await page.goto(
    '/iframe.html?id=manual-datepicker--disabled-states&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('date-picker-disabled-story')).toBeVisible();
  await expect(
    page.getByRole('textbox', { name: 'disabled date' })
  ).toBeDisabled();
  await expect(
    page.getByRole('textbox', { name: 'disabled month' })
  ).toBeDisabled();
});
