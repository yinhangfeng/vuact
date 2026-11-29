// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件交互测试。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { test, expect } from '@playwright/test';

test('Mentions manual story 渲染核心内容 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-mentions--basic&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('mentions-basic-story')).toBeVisible();
  await expect(page.getByRole('textbox')).toHaveValue('@afc163');
});

test('Mentions 支持不同尺寸输入 @e2e', async ({ page }) => {
  await page.goto(
    '/iframe.html?id=manual-mentions--size-variants&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByPlaceholder('large size')).toBeVisible();
  await expect(page.getByPlaceholder('default size')).toBeVisible();
  await expect(page.getByPlaceholder('small size')).toBeVisible();
});

test('Mentions 受控值会随输入更新 @e2e', async ({ page }) => {
  await page.goto(
    '/iframe.html?id=manual-mentions--controlled-clearable&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('mentions-controlled-state')).toContainText(
    'hello world'
  );

  await page.getByRole('textbox').first().fill('@zombieJ');
  await expect(page.getByTestId('mentions-controlled-state')).toContainText(
    '@zombieJ'
  );
});
