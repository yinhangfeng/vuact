// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件交互测试。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { test, expect } from '@playwright/test';

test('Progress manual story 渲染核心内容 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-progress--basic&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('progress-basic-story')).toContainText('50%');
});

test('Progress 支持 circle/dashboard/steps 尺寸组合 @e2e', async ({ page }) => {
  await page.goto(
    '/iframe.html?id=manual-progress--size-variants&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('progress-size-story')).toContainText(
    'Line sizes'
  );
  await expect(page.getByTestId('progress-size-story')).toContainText(
    'Circle sizes'
  );
  await expect(page.getByTestId('progress-size-story')).toContainText(
    'Dashboard sizes'
  );
  await expect(page.getByTestId('progress-size-story')).toContainText(
    'Steps sizes'
  );
});

test('Progress 支持微型圆环和状态变体 @e2e', async ({ page }) => {
  await page.goto(
    '/iframe.html?id=manual-progress--circle-status&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('progress-circle-story')).toContainText(
    '代码发布'
  );
  await expect(page.getByTestId('progress-circle-story')).toContainText('30%');
  await expect(page.getByTestId('progress-circle-story')).toContainText('70%');
  await expect(page.getByTestId('progress-circle-story')).toContainText('100%');
});
