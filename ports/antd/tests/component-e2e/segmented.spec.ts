// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件交互测试。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { test, expect } from '@playwright/test';

test('Segmented Basic 支持受控切换 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-segmented--basic&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('segmented-basic-story')).toBeVisible();
  await expect(page.getByTestId('segmented-value-state')).toContainText(
    'Daily'
  );

  await page.getByText('Monthly').click();
  await expect(page.getByTestId('segmented-value-state')).toContainText(
    'Monthly'
  );
});

test('Segmented SizeVariants 展示大中小尺寸 @e2e', async ({ page }) => {
  await page.goto(
    '/iframe.html?id=manual-segmented--size-variants&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('segmented-size-story')).toBeVisible();
  await expect(page.getByTestId('segmented-size-story')).toContainText('Large');
  await expect(page.getByTestId('segmented-size-story')).toContainText(
    'Default'
  );
  await expect(page.getByTestId('segmented-size-story')).toContainText('Small');
  await expect(page.locator('.ant-segmented')).toHaveCount(3);
});

test('Segmented DisabledOptions 展示整体禁用与单项禁用 @e2e', async ({
  page,
}) => {
  await page.goto(
    '/iframe.html?id=manual-segmented--disabled-options&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('segmented-disabled-story')).toBeVisible();
  await expect(page.getByTestId('segmented-disabled-story')).toContainText(
    'Map'
  );
  await expect(
    page.locator('.ant-segmented-item-disabled').filter({ hasText: 'Weekly' })
  ).toBeVisible();
});
