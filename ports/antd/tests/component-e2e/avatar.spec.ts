// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件交互测试。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { test, expect } from '@playwright/test';

test('Avatar manual story 渲染核心内容 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-avatar--basic&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('avatar-manual-story')).toBeVisible();
  await expect(page.getByTestId('avatar-story-marker')).toContainText(
    'Avatar manual coverage'
  );

  await expect(page.getByTestId('avatar-manual-story')).toHaveAttribute(
    'data-testid',
    'avatar-manual-story'
  );
});

test('Avatar size and badge stories 转写 upstream 展示 demo @e2e', async ({
  page,
}) => {
  await page.goto(
    '/iframe.html?id=manual-avatar--sizes-and-shapes&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('avatar-sizes-story')).toBeVisible();
  await expect(page.getByText('Large User')).toBeVisible();
  await expect(page.getByText('Square')).toBeVisible();

  await page.goto('/iframe.html?id=manual-avatar--with-badge&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('avatar-badge-story')).toBeVisible();
  await expect(page.getByText('1')).toBeVisible();
  await expect(page.getByTestId('avatar-badge-story')).toContainText(
    'dot status'
  );
});

test('Avatar dynamic story 转写 upstream dynamic demo @e2e', async ({
  page,
}) => {
  await page.goto(
    '/iframe.html?id=manual-avatar--dynamic-user-and-gap&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('avatar-dynamic-story')).toBeVisible();
  await expect(page.getByTestId('avatar-current-user')).toContainText('U');

  await page.getByRole('button', { name: 'ChangeUser' }).click();
  await expect(page.getByTestId('avatar-current-user')).toContainText('Lucy');

  await page.getByRole('button', { name: 'changeGap' }).click();
  await expect(page.getByTestId('avatar-current-gap')).toContainText('3');
});
