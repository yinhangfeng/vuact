// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件交互测试。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { test, expect } from '@playwright/test';

test('Upload Basic story 渲染上传按钮 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-upload--basic&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  const root = page.getByTestId('upload-basic-story');
  await expect(root).toBeVisible();
  await expect(root.locator('.ant-upload').first()).toBeVisible();
  await expect(
    root.getByRole('button', { name: /Click to Upload/ })
  ).toBeVisible();
});

test('Upload DefaultFileList story 渲染三种状态文件 @e2e', async ({ page }) => {
  await page.goto(
    '/iframe.html?id=manual-upload--default-file-list&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  const root = page.getByTestId('upload-default-file-list-story');
  await expect(root).toBeVisible();
  // upload list 渲染三个文件项
  await expect(root.locator('.ant-upload-list-item')).toHaveCount(3);
  await expect(root.getByText('xxx.png')).toBeVisible();
  await expect(root.getByText('yyy.png')).toBeVisible();
  await expect(root.getByText('zzz.png')).toBeVisible();
});

test('Upload Drag story 渲染拖拽区域 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-upload--drag&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  const root = page.getByTestId('upload-drag-story');
  await expect(root).toBeVisible();
  await expect(root.locator('.ant-upload-drag')).toBeVisible();
  await expect(
    root.getByText('Click or drag file to this area to upload')
  ).toBeVisible();
});
