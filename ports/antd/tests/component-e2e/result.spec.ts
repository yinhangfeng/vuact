// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件交互测试。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { test, expect } from '@playwright/test';

test('Result manual story 渲染核心内容 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-result--basic&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('result-basic-story')).toContainText('403');
  await expect(page.getByTestId('result-basic-story')).toContainText(
    'Sorry, you are not authorized to access this page.'
  );
  await expect(page.getByRole('button', { name: 'Back Home' })).toBeVisible();
});

test('Result 展示 404 页面不存在状态 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-result--not-found&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('result-not-found-story')).toContainText('404');
  await expect(page.getByTestId('result-not-found-story')).toContainText(
    'Sorry, the page you visited does not exist.'
  );
});

test('Result 展示 500 服务错误状态 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-result--server-error&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('result-server-error-story')).toContainText(
    '500'
  );
  await expect(page.getByTestId('result-server-error-story')).toContainText(
    'Sorry, something went wrong.'
  );
});
