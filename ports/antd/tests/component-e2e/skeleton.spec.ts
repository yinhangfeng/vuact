// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件交互测试。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { test, expect } from '@playwright/test';

test('Skeleton Basic 展示默认骨架屏 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-skeleton--basic&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('skeleton-basic-story')).toBeVisible();
  await expect(page.locator('.ant-skeleton')).toBeVisible();
  await expect(page.locator('.ant-skeleton-title')).toBeVisible();
  await expect(page.locator('.ant-skeleton-paragraph li')).toHaveCount(3);
});

test('Skeleton ActiveParagraph 展示 active 与多行段落 @e2e', async ({
  page,
}) => {
  await page.goto(
    '/iframe.html?id=manual-skeleton--active-paragraph&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('skeleton-active-story')).toBeVisible();
  await expect(page.locator('.ant-skeleton-active')).toBeVisible();
  await expect(page.locator('.ant-skeleton-paragraph li')).toHaveCount(4);
});

test('Skeleton LoadingContent 支持加载内容切换 @e2e', async ({ page }) => {
  await page.goto(
    '/iframe.html?id=manual-skeleton--loading-content&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('skeleton-content-story')).toBeVisible();
  await expect(page.getByText('Ant Design, a design language')).toBeVisible();

  await page.getByRole('button', { name: 'Show Skeleton' }).click();
  await expect(
    page.getByTestId('skeleton-content-story').locator('.ant-skeleton')
  ).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Show Skeleton' })
  ).toBeDisabled();

  await page.getByRole('button', { name: 'Show Content' }).click();
  await expect(page.getByText('Ant Design, a design language')).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Show Skeleton' })
  ).toBeEnabled();
});
