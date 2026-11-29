// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件交互测试。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { test, expect } from '@playwright/test';

test('InputNumber manual story 渲染核心内容 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-inputnumber--basic&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('input-number-manual-story')).toBeVisible();
  await expect(page.getByTestId('input-number-story-marker')).toContainText(
    'InputNumber manual coverage'
  );

  await expect(page.getByTestId('input-number-manual-story')).toHaveAttribute(
    'data-testid',
    'input-number-manual-story'
  );
});

test('InputNumber size, controlled and disabled stories 转写 upstream demo @e2e', async ({
  page,
}) => {
  await page.goto(
    '/iframe.html?id=manual-inputnumber--size-variants&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('input-number-size-story')).toBeVisible();
  await expect(page.locator('input[value="3"]')).toHaveCount(3);
  await expect(page.getByTestId('input-number-size-story')).toContainText(
    'large'
  );
  await expect(page.getByTestId('input-number-size-story')).toContainText(
    'small'
  );

  await page.goto(
    '/iframe.html?id=manual-inputnumber--controlled-value&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('input-number-controlled-story')).toBeVisible();
  await expect(page.getByTestId('input-number-controlled-state')).toContainText(
    '3'
  );
  await page.locator('input').fill('8');
  await expect(page.getByTestId('input-number-controlled-state')).toContainText(
    '8'
  );

  await page.goto(
    '/iframe.html?id=manual-inputnumber--disabled-toggle&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('input-number-disabled-story')).toBeVisible();
  await expect(page.locator('input')).toBeDisabled();
  await page.getByRole('button', { name: 'Toggle disabled' }).click();
  await expect(page.locator('input')).toBeEnabled();
});
