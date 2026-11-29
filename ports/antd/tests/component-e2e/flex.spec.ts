// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件交互测试。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { test, expect } from '@playwright/test';

test('Flex manual story 渲染核心内容 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-flex--basic&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('flex-manual-story')).toBeVisible();
  await expect(page.getByTestId('flex-story-marker')).toContainText(
    'Flex manual coverage'
  );

  await expect(page.getByTestId('flex-manual-story')).toHaveAttribute(
    'data-testid',
    'flex-manual-story'
  );
});

test('Flex direction and align stories 转写 upstream demo @e2e', async ({
  page,
}) => {
  await page.goto(
    '/iframe.html?id=manual-flex--direction-toggle&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('flex-direction-story')).toBeVisible();
  await expect(page.getByTestId('flex-direction-state')).toContainText(
    'horizontal'
  );

  await page.getByRole('button', { name: 'vertical' }).click();
  await expect(page.getByTestId('flex-direction-state')).toContainText(
    'vertical'
  );

  await page.goto('/iframe.html?id=manual-flex--align-controls&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('flex-align-story')).toBeVisible();
  await expect(page.getByTestId('flex-align-story')).toContainText('Primary');
  await expect(page.getByTestId('flex-justify-state')).toContainText(
    'flex-start'
  );
});

test('Flex card combination story 转写 upstream demo @e2e', async ({
  page,
}) => {
  await page.goto(
    '/iframe.html?id=manual-flex--card-combination&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('flex-combination-story')).toBeVisible();
  await expect(page.getByText('Get Started')).toBeVisible();
  await expect(
    page.getByText(/enterprise-class UI design language/i)
  ).toBeVisible();
});
