// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件交互测试。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { test, expect } from '@playwright/test';

test('Collapse manual story 渲染核心内容 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-collapse--basic&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('collapse-manual-story')).toBeVisible();
  await expect(page.getByTestId('collapse-story-marker')).toContainText(
    'Collapse manual coverage'
  );

  await expect(page.getByTestId('collapse-manual-story')).toHaveAttribute(
    'data-testid',
    'collapse-manual-story'
  );
});

test('Collapse panels and accordion stories 转写 upstream demo @e2e', async ({
  page,
}) => {
  await page.goto(
    '/iframe.html?id=manual-collapse--multiple-panels&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('collapse-panels-story')).toBeVisible();
  await expect(page.getByText('This is panel header 1')).toBeVisible();
  await expect(page.getByText('This is panel header 2')).toBeVisible();
  await expect(
    page.getByText('Known for its loyalty and faithfulness')
  ).toBeVisible();

  await page.goto(
    '/iframe.html?id=manual-collapse--accordion-panels&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('collapse-accordion-story')).toBeVisible();
  await expect(page.getByTestId('collapse-accordion-story')).toContainText(
    'accordion enabled'
  );
});

test('Collapse size and placement stories 转写 upstream demo @e2e', async ({
  page,
}) => {
  await page.goto(
    '/iframe.html?id=manual-collapse--size-variants&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('collapse-size-story')).toBeVisible();
  await expect(page.getByTestId('collapse-size-story')).toContainText(
    'This is small size panel header'
  );
  await expect(page.getByTestId('collapse-size-story')).toContainText(
    'This is large size panel header'
  );

  await page.goto(
    '/iframe.html?id=manual-collapse--expand-icon-placement&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('collapse-placement-story')).toBeVisible();
  await expect(page.getByTestId('collapse-placement-state')).toContainText(
    'start'
  );

  await page.getByRole('button', { name: 'Use end placement' }).click();
  await expect(page.getByTestId('collapse-placement-state')).toContainText(
    'end'
  );
});
