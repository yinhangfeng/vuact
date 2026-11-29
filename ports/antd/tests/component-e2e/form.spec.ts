// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件交互测试。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { test, expect } from '@playwright/test';

test('Form manual story 渲染核心内容 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-form--basic&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('form-manual-story')).toBeVisible();
  await expect(page.getByTestId('form-story-marker')).toContainText(
    'Form manual coverage'
  );

  await expect(page.getByTestId('form-manual-story')).toHaveAttribute(
    'data-testid',
    'form-manual-story'
  );
  await expect(page.getByTestId('form-manual-story')).toContainText('表单容器');
  await expect(page.getByText('表单容器')).toBeVisible();
});

test('Form login and layout stories 转写 upstream demo @e2e', async ({
  page,
}) => {
  await page.goto('/iframe.html?id=manual-form--login-form&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('form-login-story')).toBeVisible();
  await expect(page.getByText('Username')).toBeVisible();
  await expect(page.getByText('Password')).toBeVisible();
  await expect(page.getByPlaceholder('Username')).toBeVisible();
  await expect(page.getByPlaceholder('Password')).toBeVisible();
  await expect(page.getByText('Remember me')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Submit' })).toBeVisible();

  await page.goto(
    '/iframe.html?id=manual-form--layout-variants&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('form-layout-story')).toBeVisible();
  await expect(page.getByTestId('form-layout-state')).toContainText(
    'horizontal'
  );
  await page.getByRole('button', { name: 'Vertical' }).click();
  await expect(page.getByTestId('form-layout-state')).toContainText('vertical');
  await page.getByRole('button', { name: 'Inline' }).click();
  await expect(page.getByTestId('form-layout-state')).toContainText('inline');
});
