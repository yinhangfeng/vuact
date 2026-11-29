// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件交互测试。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { test, expect } from '@playwright/test';

test('Switch Basic story 支持 defaultChecked 与受控切换 @e2e', async ({
  page,
}) => {
  await page.goto('/iframe.html?id=manual-switch--basic&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  const root = page.getByTestId('switch-basic-story');
  await expect(root).toBeVisible();

  const control = root.getByRole('switch');
  await expect(control).toHaveAttribute('aria-checked', 'true');
  await control.click();
  await expect(control).toHaveAttribute('aria-checked', 'false');
  await expect(page.getByTestId('switch-checked-state')).toHaveText(
    'checked: false'
  );
});

test('Switch SizeAndLoading story 渲染 small + loading 变体 @e2e', async ({
  page,
}) => {
  await page.goto(
    '/iframe.html?id=manual-switch--size-and-loading&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  const root = page.getByTestId('switch-size-loading-story');
  await expect(root).toBeVisible();
  await expect(root.locator('.ant-switch')).toHaveCount(4);
  await expect(root.locator('.ant-switch-small')).toHaveCount(2);
  await expect(root.locator('.ant-switch-loading')).toHaveCount(2);
});

test('Switch TextAndIcon story 渲染 checkedChildren/unCheckedChildren @e2e', async ({
  page,
}) => {
  await page.goto(
    '/iframe.html?id=manual-switch--text-and-icon&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  const root = page.getByTestId('switch-text-icon-story');
  await expect(root).toBeVisible();
  await expect(root.getByText('开启').first()).toBeVisible();
  await expect(root.getByText('关闭').first()).toBeVisible();
  await expect(root.locator('.anticon-check')).toHaveCount(1);
  await expect(root.locator('.anticon-close')).toHaveCount(1);
});
