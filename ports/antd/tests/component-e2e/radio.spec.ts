// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件交互测试。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { test, expect } from '@playwright/test';

test('Radio manual story 渲染核心内容 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-radio--basic&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('radio-basic-story')).toBeVisible();
  await expect(page.getByLabel('Radio')).not.toBeChecked();

  await page.getByLabel('Radio').check();
  await expect(page.getByTestId('radio-checked-state')).toContainText(
    'checked'
  );
});

test('Radio 展示不同尺寸的单选按钮组语义 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-radio--size-variants&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('radio-size-story')).toContainText('large');
  await expect(page.getByTestId('radio-size-story')).toContainText('default');
  await expect(page.getByTestId('radio-size-story')).toContainText('small');
  await expect(page.getByTestId('radio-size-story')).toContainText('Hangzhou');
  await expect(page.getByTestId('radio-size-story')).toContainText('Shanghai');
});

test('Radio 支持 disabled 切换 @e2e', async ({ page }) => {
  await page.goto(
    '/iframe.html?id=manual-radio--disabled-toggle&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByLabel('Disabled unchecked')).toBeDisabled();

  await page.getByRole('button', { name: 'Toggle disabled' }).click();
  await expect(page.getByLabel('Disabled unchecked')).toBeEnabled();
});
