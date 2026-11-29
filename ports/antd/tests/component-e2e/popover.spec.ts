// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件交互测试。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { test, expect } from '@playwright/test';

test('Popover manual story 渲染核心内容 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-popover--basic&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('popover-basic-story')).toBeVisible();

  await page.getByRole('button', { name: 'Hover me' }).hover();
  await expect(page.getByRole('tooltip')).toContainText('Title');
  await expect(page.getByRole('tooltip')).toContainText('Content');
});

test('Popover 支持箭头显示模式切换 @e2e', async ({ page }) => {
  await page.goto(
    '/iframe.html?id=manual-popover--arrow-controls&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('popover-arrow-state')).toContainText('Show');

  await page.getByRole('button', { name: 'Center' }).click();
  await expect(page.getByTestId('popover-arrow-state')).toContainText('Center');
  await expect(page.getByTestId('popover-arrow-story')).toContainText('Top');
  await expect(page.getByTestId('popover-arrow-story')).toContainText('Bottom');
});

test('Popover 支持多 placement 默认打开 @e2e', async ({ page }) => {
  await page.goto(
    '/iframe.html?id=manual-popover--placement-grid&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('popover-placement-story')).toContainText(
    'topLeft'
  );
  await expect(page.getByTestId('popover-placement-story')).toContainText(
    'rightBottom'
  );
});
