// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件交互测试。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { test, expect } from '@playwright/test';

test('Tour Basic story 点击 Begin Tour 打开三步引导 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-tour--basic&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  const root = page.getByTestId('tour-basic-story');
  await expect(root).toBeVisible();
  await expect(root.getByRole('button', { name: 'Upload' })).toBeVisible();
  await expect(root.getByRole('button', { name: 'Save' })).toBeVisible();

  await root.getByRole('button', { name: 'Begin Tour' }).click();
  await expect(page.locator('.ant-tour').first()).toBeVisible();
  await expect(
    page.locator('.ant-tour-title').filter({ hasText: 'Upload File' })
  ).toBeVisible();
  await expect(
    page.locator('.ant-tour-description').filter({ hasText: 'Put your files' })
  ).toBeVisible();
});

test('Tour ToggleSteps story 显示当前步骤索引 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-tour--toggle-steps&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  const root = page.getByTestId('tour-toggle-steps-story');
  await expect(root).toBeVisible();
  const status = page.getByTestId('tour-state');
  await expect(status).toHaveText('open: false');

  await root.getByRole('button', { name: 'Begin Tour' }).click();
  await expect(status).toHaveText('open: true');
});
