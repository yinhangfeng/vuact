// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件交互测试。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { test, expect } from '@playwright/test';

test('Image manual story 渲染核心内容 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-image--basic&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('image-manual-story')).toBeVisible();
  await expect(page.getByTestId('image-story-marker')).toContainText(
    'Image manual coverage'
  );

  await expect(page.getByTestId('image-manual-story')).toHaveAttribute(
    'data-testid',
    'image-manual-story'
  );
});

test('Image preview and cover stories 转写 upstream demo @e2e', async ({
  page,
}) => {
  await page.goto(
    '/iframe.html?id=manual-image--preview-controlled&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('image-preview-story')).toBeVisible();
  await expect(page.getByTestId('image-preview-state')).toContainText('closed');
  await page.getByRole('button', { name: 'show image preview' }).click();
  await expect(page.getByTestId('image-preview-state')).toContainText('open');
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('image-preview-state')).toContainText('closed');

  await page.goto(
    '/iframe.html?id=manual-image--cover-placements&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('image-cover-story')).toBeVisible();
  await page.getByAltText('cover-center').hover();
  await expect(page.getByText('center')).toBeVisible();
  await page.getByAltText('cover-top').hover();
  await expect(page.getByText('top')).toBeVisible();
  await page.getByAltText('cover-bottom').hover();
  await expect(page.getByText('bottom')).toBeVisible();
});
