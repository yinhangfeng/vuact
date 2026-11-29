// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件交互测试。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { test, expect } from '@playwright/test';

test('Timeline Basic story 渲染 4 个 item 的内容 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-timeline--basic&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  const root = page.getByTestId('timeline-basic-story');
  await expect(root).toBeVisible();
  await expect(root.locator('.ant-timeline-item')).toHaveCount(4);
  await expect(
    root.getByText('Create a services site 2015-09-01').first()
  ).toBeVisible();
});

test('Timeline Alternate story 使用 alternate 模式与彩色节点 @e2e', async ({
  page,
}) => {
  await page.goto('/iframe.html?id=manual-timeline--alternate&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  const root = page.getByTestId('timeline-alternate-story');
  await expect(root).toBeVisible();
  await expect(root.locator('.ant-timeline-layout-alternate')).toHaveCount(1);
  await expect(root.locator('.ant-timeline-item')).toHaveCount(6);
  await expect(root.locator('.ant-timeline-item-color-green')).toHaveCount(1);
  await expect(root.locator('.ant-timeline-item-color-red')).toHaveCount(1);
});

test('Timeline ToggleReverse story 切换 reverse 顺序 @e2e', async ({
  page,
}) => {
  await page.goto(
    '/iframe.html?id=manual-timeline--toggle-reverse&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  const root = page.getByTestId('timeline-toggle-reverse-story');
  await expect(root).toBeVisible();
  const items = root.locator('.ant-timeline-item');
  await expect(items).toHaveCount(4);
  await expect(items.first()).toContainText('Create a services site');

  await root.getByRole('button', { name: 'Toggle Reverse' }).click();
  await expect(page.getByTestId('timeline-reverse-state')).toHaveText(
    'reverse: true'
  );
  await expect(items.first()).toContainText('Recording...');
});
