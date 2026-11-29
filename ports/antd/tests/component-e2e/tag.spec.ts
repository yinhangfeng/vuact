// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件交互测试。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { test, expect } from '@playwright/test';

test('Tag Basic story 渲染默认 / closeIcon / 链接 tag @e2e', async ({
  page,
}) => {
  await page.goto('/iframe.html?id=manual-tag--basic&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  const root = page.getByTestId('tag-basic-story');
  await expect(root).toBeVisible();
  await expect(root.locator('.ant-tag')).toHaveCount(5);
  await expect(root.getByText('Tag 1').first()).toBeVisible();
  await expect(root.getByRole('link', { name: 'Link' })).toBeVisible();
  await expect(root.locator('.ant-tag-close-icon')).toHaveCount(3);
});

test('Tag Colorful story 渲染 preset 与 custom 颜色 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-tag--colorful&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  const root = page.getByTestId('tag-colorful-story');
  await expect(root).toBeVisible();
  await expect(root.locator('.ant-tag-magenta')).toHaveCount(3);
  await expect(root.locator('.ant-tag-blue')).toHaveCount(3);
  await expect(root.getByText('#f50').first()).toBeVisible();
});

test('Tag Status story 渲染 status 颜色与图标 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-tag--status&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  const root = page.getByTestId('tag-status-story');
  await expect(root).toBeVisible();
  await expect(root.locator('.ant-tag-success')).toHaveCount(3);
  await expect(root.locator('.ant-tag-error')).toHaveCount(3);
  await expect(root.locator('.ant-tag-warning')).toHaveCount(3);
  await expect(root.locator('.ant-tag-processing')).toHaveCount(3);
});
