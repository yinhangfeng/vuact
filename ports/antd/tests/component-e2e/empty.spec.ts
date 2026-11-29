// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件交互测试。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { test, expect } from '@playwright/test';

test('Empty manual story 渲染核心内容 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-empty--basic&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('empty-manual-story')).toBeVisible();
  await expect(page.getByTestId('empty-story-marker')).toContainText(
    'Empty manual coverage'
  );

  await expect(page.getByTestId('empty-manual-story')).toHaveAttribute(
    'data-testid',
    'empty-manual-story'
  );
  await expect(page.getByTestId('empty-manual-story')).toContainText(
    '暂无数据'
  );
});

test('Empty basic and simple stories 转写 upstream demo @e2e', async ({
  page,
}) => {
  await page.goto('/iframe.html?id=manual-empty--default-empty&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('empty-default-story')).toBeVisible();
  await expect(page.getByTestId('empty-default-story')).toContainText(
    'No Data'
  );

  await page.goto(
    '/iframe.html?id=manual-empty--simple-description&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('empty-simple-story')).toBeVisible();
  await expect(page.getByTestId('empty-simple-story')).toContainText(
    '暂无数据'
  );
});

test('Empty customized story 转写 upstream demo @e2e', async ({ page }) => {
  await page.goto(
    '/iframe.html?id=manual-empty--customized-content&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('empty-customized-story')).toBeVisible();
  await expect(page.getByTestId('empty-customized-story')).toContainText(
    'Customize Description'
  );
  await expect(page.getByRole('button', { name: 'Create Now' })).toBeVisible();
});
