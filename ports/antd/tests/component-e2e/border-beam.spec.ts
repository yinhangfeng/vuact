// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件交互测试。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { test, expect } from '@playwright/test';

test('BorderBeam manual story 渲染核心内容 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-borderbeam--basic&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('border-beam-manual-story')).toBeVisible();
  await expect(page.getByTestId('border-beam-story-marker')).toContainText(
    'BorderBeam manual coverage'
  );

  await expect(page.getByTestId('border-beam-manual-story')).toHaveAttribute(
    'data-testid',
    'border-beam-manual-story'
  );
});

test('BorderBeam workspace story 转写 upstream basic demo @e2e', async ({
  page,
}) => {
  await page.goto(
    '/iframe.html?id=manual-borderbeam--workspace-overview&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('border-beam-workspace-story')).toBeVisible();
  await expect(page.getByText('Workspace overview')).toBeVisible();
  await expect(page.getByText('Review task status')).toBeVisible();
});

test('BorderBeam gradient and radius stories 转写 upstream advanced demo @e2e', async ({
  page,
}) => {
  await page.goto(
    '/iframe.html?id=manual-borderbeam--gradient-presets&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('border-beam-gradient-story')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Sunset' })).toBeVisible();
  await expect(page.getByText('A calm blue-green accent')).toBeVisible();

  await page.getByRole('button', { name: 'Sunset' }).click();
  await expect(page.getByTestId('border-beam-current-preset')).toContainText(
    'Sunset'
  );

  await page.goto(
    '/iframe.html?id=manual-borderbeam--non-uniform-radius&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('border-beam-radius-story')).toBeVisible();
  await expect(page.getByText('Activity stream')).toBeVisible();
  await expect(page.getByRole('button', { name: 'View queue' })).toBeVisible();
});
