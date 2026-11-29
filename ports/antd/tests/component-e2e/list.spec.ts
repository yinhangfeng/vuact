// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件交互测试。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { test, expect } from '@playwright/test';

test('List manual story 渲染核心内容 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-list--basic&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('list-manual-story')).toBeVisible();
  await expect(page.getByTestId('list-story-marker')).toContainText(
    'List manual coverage'
  );

  await expect(page.getByTestId('list-manual-story')).toHaveAttribute(
    'data-testid',
    'list-manual-story'
  );
});

test('List basic, size and grid stories 转写 upstream demo @e2e', async ({
  page,
}) => {
  await page.goto('/iframe.html?id=manual-list--avatar-items&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('list-avatar-story')).toBeVisible();
  await expect(page.getByTestId('list-avatar-story')).toContainText(
    'Ant Design Title 1'
  );
  await expect(page.getByTestId('list-avatar-story')).toContainText(
    'background applications'
  );

  await page.goto('/iframe.html?id=manual-list--size-variants&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('list-size-story')).toBeVisible();
  await expect(page.getByTestId('list-size-story')).toContainText(
    'Default Size'
  );
  await expect(page.getByTestId('list-size-story')).toContainText('Small Size');
  await expect(page.getByTestId('list-size-story')).toContainText('Large Size');

  await page.goto('/iframe.html?id=manual-list--grid-cards&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('list-grid-story')).toBeVisible();
  await expect(page.getByTestId('list-grid-story')).toContainText('Title 1');
  await expect(page.getByTestId('list-grid-story')).toContainText(
    'Card content'
  );
});
