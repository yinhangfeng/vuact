// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件交互测试。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { test, expect } from '@playwright/test';

test('Alert manual story 渲染核心内容 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-alert--basic&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('alert-manual-story')).toBeVisible();
  await expect(page.getByTestId('alert-story-marker')).toContainText(
    'Alert manual coverage'
  );

  await expect(page.getByTestId('alert-manual-story')).toHaveAttribute(
    'data-testid',
    'alert-manual-story'
  );
});

test('Alert success and description stories 转写 upstream 基础 demo @e2e', async ({
  page,
}) => {
  await page.goto(
    '/iframe.html?id=manual-alert--success-and-description&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(
    page.getByTestId('alert-success-description-story')
  ).toBeVisible();
  await expect(page.getByText('Success Text').first()).toBeVisible();
  await expect(
    page.getByText(
      'Success Description Success Description Success Description'
    )
  ).toBeVisible();
});

test('Alert action list story 转写 upstream action demo @e2e', async ({
  page,
}) => {
  await page.goto('/iframe.html?id=manual-alert--action-list&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('alert-action-story')).toBeVisible();
  await expect(page.getByText('Success Tips')).toBeVisible();
  await expect(page.getByRole('button', { name: 'UNDO' })).toBeVisible();
  await expect(
    page.getByText('Error Description Error Description')
  ).toBeVisible();
  await expect(page.getByRole('button', { name: 'Accept' })).toBeVisible();
});
