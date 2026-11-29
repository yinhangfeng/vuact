// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件交互测试。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { test, expect } from '@playwright/test';

test('Typography Basic story 渲染标题与段落 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-typography--basic&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  const root = page.getByTestId('typography-basic-story');
  await expect(root).toBeVisible();
  await expect(
    root.getByRole('heading', { name: 'Introduction' })
  ).toBeVisible();
  await expect(
    root.getByRole('heading', { name: 'Guidelines and Resources' })
  ).toBeVisible();
  await expect(root.locator('code').first()).toBeVisible();
  await expect(root.locator('kbd').filter({ hasText: 'Esc' })).toBeVisible();
});

test('Typography TextStyles story 覆盖文本变体 @e2e', async ({ page }) => {
  await page.goto(
    '/iframe.html?id=manual-typography--text-styles&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  const root = page.getByTestId('typography-text-styles-story');
  await expect(root).toBeVisible();
  await expect(root.locator('.ant-typography-secondary')).toBeVisible();
  await expect(root.locator('.ant-typography-success')).toBeVisible();
  await expect(root.locator('.ant-typography-warning')).toBeVisible();
  await expect(root.locator('.ant-typography-danger')).toBeVisible();
  await expect(root.locator('mark')).toBeVisible();
  await expect(
    root.locator('a', { hasText: 'Ant Design (Link)' })
  ).toBeVisible();
});

test('Typography Titles story 渲染五级标题 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-typography--titles&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  const root = page.getByTestId('typography-titles-story');
  await expect(root).toBeVisible();
  await expect(root.getByRole('heading', { level: 1 })).toHaveText(
    'h1. Ant Design'
  );
  await expect(root.getByRole('heading', { level: 2 })).toHaveText(
    'h2. Ant Design'
  );
  await expect(root.getByRole('heading', { level: 5 })).toHaveText(
    'h5. Ant Design'
  );
});
