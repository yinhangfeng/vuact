// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件交互测试。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { test, expect } from '@playwright/test';

test('Descriptions manual story 渲染核心内容 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-descriptions--basic&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('descriptions-manual-story')).toBeVisible();
  await expect(page.getByTestId('descriptions-story-marker')).toContainText(
    'Descriptions manual coverage'
  );

  await expect(page.getByTestId('descriptions-manual-story')).toHaveAttribute(
    'data-testid',
    'descriptions-manual-story'
  );
  await expect(page.getByTestId('descriptions-manual-story')).toContainText(
    '用户信息'
  );
});

test('Descriptions user info and size stories 转写 upstream demo @e2e', async ({
  page,
}) => {
  await page.goto(
    '/iframe.html?id=manual-descriptions--user-info&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('descriptions-user-info-story')).toBeVisible();
  await expect(page.getByTestId('descriptions-user-info-story')).toContainText(
    'User Info'
  );
  await expect(page.getByTestId('descriptions-user-info-story')).toContainText(
    'Zhou Maomao'
  );

  await page.goto(
    '/iframe.html?id=manual-descriptions--size-variants&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('descriptions-size-story')).toBeVisible();
  await expect(page.getByTestId('descriptions-size-state')).toContainText(
    'large'
  );
  await expect(page.getByText('Custom Size').first()).toBeVisible();

  await page.getByRole('button', { name: 'small' }).click();
  await expect(page.getByTestId('descriptions-size-state')).toContainText(
    'small'
  );
});

test('Descriptions bordered and filled stories 转写 upstream demo @e2e', async ({
  page,
}) => {
  await page.goto(
    '/iframe.html?id=manual-descriptions--bordered-order-info&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('descriptions-bordered-story')).toBeVisible();
  await expect(page.getByTestId('descriptions-bordered-story')).toContainText(
    'Running'
  );

  await page.goto(
    '/iframe.html?id=manual-descriptions--filled-rows&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('descriptions-filled-story')).toBeVisible();
  await expect(page.getByTestId('descriptions-filled-story')).toContainText(
    'Hangzhou, Zhejiang'
  );
});
