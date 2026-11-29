// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件交互测试。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { test, expect } from '@playwright/test';

test('Transfer Basic story 渲染左右两列与 20 项内容 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-transfer--basic&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  const root = page.getByTestId('transfer-basic-story');
  await expect(root).toBeVisible();
  await expect(root.locator('.ant-transfer')).toHaveCount(1);
  await expect(root.locator('.ant-transfer-section')).toHaveCount(2);
  await expect(root.locator('.ant-transfer-list-content-item')).toHaveCount(20);
  await expect(root.getByText('content1', { exact: true })).toBeVisible();
});

test('Transfer Advanced story 渲染搜索/底部按钮 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-transfer--advanced&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  const root = page.getByTestId('transfer-advanced-story');
  await expect(root).toBeVisible();
  await expect(root.getByPlaceholder('Search here')).toHaveCount(2);
  await expect(
    root.getByRole('button', { name: 'Left button reload' })
  ).toBeVisible();
  await expect(
    root.getByRole('button', { name: 'Right button reload' })
  ).toBeVisible();
});

test('Transfer ControlledKeys story 渲染受控选中状态 @e2e', async ({
  page,
}) => {
  await page.goto(
    '/iframe.html?id=manual-transfer--controlled-keys&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  const root = page.getByTestId('transfer-controlled-keys-story');
  await expect(root).toBeVisible();
  await expect(page.getByTestId('transfer-target-keys')).toContainText(
    'targetKeys: 11,12,13,14,15,16,17,18,19'
  );
});
