// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件交互测试。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { test, expect } from '@playwright/test';

test('Steps Basic story 渲染默认与 outlined 变体 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-steps--basic&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  const root = page.getByTestId('steps-basic-story');
  await expect(root).toBeVisible();
  await expect(root.locator('.ant-steps')).toHaveCount(4);
  await expect(root.getByText('Finished').first()).toBeVisible();
  await expect(root.getByText('Left 00:00:08').first()).toBeVisible();
});

test('Steps StepNext story 支持 next/previous 受控切换 @e2e', async ({
  page,
}) => {
  await page.goto('/iframe.html?id=manual-steps--step-next&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  const root = page.getByTestId('steps-step-next-story');
  await expect(root).toBeVisible();
  await expect(page.getByTestId('steps-current')).toHaveText('current: 0');
  await expect(root.getByText('First-content').first()).toBeVisible();

  await root.getByRole('button', { name: 'Next' }).click();
  await expect(page.getByTestId('steps-current')).toHaveText('current: 1');
  await expect(root.getByText('Second-content').first()).toBeVisible();

  await root.getByRole('button', { name: 'Next' }).click();
  await expect(page.getByTestId('steps-current')).toHaveText('current: 2');
  await expect(root.getByRole('button', { name: 'Done' })).toBeVisible();

  await root.getByRole('button', { name: 'Previous' }).click();
  await expect(page.getByTestId('steps-current')).toHaveText('current: 1');
});

test('Steps ErrorAndVertical story 渲染 error 状态与 vertical 排版 @e2e', async ({
  page,
}) => {
  await page.goto(
    '/iframe.html?id=manual-steps--error-and-vertical&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  const root = page.getByTestId('steps-error-vertical-story');
  await expect(root).toBeVisible();
  await expect(root.locator('.ant-steps-item-error')).toHaveCount(1);
  await expect(root.locator('.ant-steps-vertical')).toHaveCount(2);
});
