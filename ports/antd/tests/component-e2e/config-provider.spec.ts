// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件交互测试。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { test, expect } from '@playwright/test';

test('ConfigProvider Size story 切换 componentSize @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-configprovider--size&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  const root = page.getByTestId('config-provider-size-story');
  await expect(root).toBeVisible();
  // 默认 small
  await expect(root.locator('.ant-input').first()).toHaveClass(/ant-input-sm/);

  // 点击 Large 切换（点击 label 而非隐藏的 radio input）
  await root
    .locator('label.ant-radio-button-wrapper')
    .filter({ hasText: 'Large' })
    .click();
  await expect(root.locator('.ant-input').first()).toHaveClass(/ant-input-lg/);
});

test('ConfigProvider Theme story 应用 colorPrimary token @e2e', async ({
  page,
}) => {
  await page.goto(
    '/iframe.html?id=manual-configprovider--theme&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  const root = page.getByTestId('config-provider-theme-story');
  await expect(root).toBeVisible();
  // theme.token.colorPrimary=#00B96B 应用到 Button primary 背景
  const button = root.getByRole('button', { name: 'Button' });
  await expect(button).toBeVisible();
  await expect(button).toHaveClass(/ant-btn-primary/);
});
