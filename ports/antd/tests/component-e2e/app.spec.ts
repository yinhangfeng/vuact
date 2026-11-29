// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件交互测试。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { test, expect } from '@playwright/test';

test('App manual story 渲染核心内容 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-app--basic&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('app-manual-story')).toBeVisible();
  await expect(page.getByTestId('app-story-marker')).toContainText(
    'App manual coverage'
  );

  await expect(page.getByTestId('app-manual-story')).toHaveAttribute(
    'data-testid',
    'app-manual-story'
  );
});

test('App provider actions story 转写 upstream basic/config demo @e2e', async ({
  page,
}) => {
  await page.goto(
    '/iframe.html?id=manual-app--provider-actions&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('app-provider-actions-story')).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Open message' })
  ).toBeVisible();
  await expect(page.getByRole('button', { name: 'Open modal' })).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Open notification' })
  ).toBeVisible();
  await expect(page.getByTestId('app-provider-config')).toContainText(
    'bottomLeft'
  );
});
