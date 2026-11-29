// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件交互测试。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { test, expect } from '@playwright/test';

test('Slider Basic 支持受控值与禁用切换 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-slider--basic&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('slider-basic-story')).toBeVisible();
  await expect(page.getByTestId('slider-value-state')).toContainText('30');
  await expect(page.locator('.ant-slider')).toHaveCount(2);

  await page.getByRole('button', { name: 'Toggle disabled' }).click();
  await expect(
    page.getByTestId('slider-basic-story').locator('.ant-slider-disabled')
  ).toHaveCount(2);
});

test('Slider DraggableTrack 展示可拖拽区间 @e2e', async ({ page }) => {
  await page.goto(
    '/iframe.html?id=manual-slider--draggable-track&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('slider-draggable-story')).toBeVisible();
  await expect(page.getByTestId('slider-range-state')).toContainText('20 - 50');
  await expect(page.locator('.ant-slider-handle')).toHaveCount(2);
});

test('Slider EditableRange 展示可编辑多节点区间 @e2e', async ({ page }) => {
  await page.goto(
    '/iframe.html?id=manual-slider--editable-range&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('slider-editable-story')).toBeVisible();
  await expect(page.getByTestId('slider-editable-state')).toContainText(
    '20, 80'
  );
  await expect(page.locator('.ant-slider-handle')).toHaveCount(2);
});
