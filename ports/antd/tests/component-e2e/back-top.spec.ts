// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件交互测试。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { test, expect } from '@playwright/test';

test('BackTop manual story 渲染核心内容 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-backtop--basic&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('back-top-manual-story')).toBeVisible();
  await expect(page.getByTestId('back-top-story-marker')).toContainText(
    'BackTop manual coverage'
  );

  await expect(page.getByTestId('back-top-manual-story')).toHaveAttribute(
    'data-testid',
    'back-top-manual-story'
  );
});

test('BackTop scroll hint story 转写 upstream basic demo @e2e', async ({
  page,
}) => {
  await page.goto('/iframe.html?id=manual-backtop--scroll-hint&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('back-top-scroll-story')).toBeVisible();
  await expect(
    page.getByText('Scroll down to see the bottom-right.')
  ).toBeVisible();
  await expect(page.getByTestId('back-top-scroll-target')).toContainText(
    'Bottom sentinel'
  );
});
