// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件交互测试。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { test, expect } from '@playwright/test';

test('Breadcrumb manual story 渲染核心内容 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-breadcrumb--basic&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('breadcrumb-manual-story')).toBeVisible();
  await expect(page.getByTestId('breadcrumb-story-marker')).toContainText(
    'Breadcrumb manual coverage'
  );

  await expect(page.getByTestId('breadcrumb-manual-story')).toHaveAttribute(
    'data-testid',
    'breadcrumb-manual-story'
  );
  await expect(page.getByTestId('breadcrumb-manual-story')).toContainText(
    '首页'
  );
});

test('Breadcrumb links and separator stories 转写 upstream demo @e2e', async ({
  page,
}) => {
  await page.goto(
    '/iframe.html?id=manual-breadcrumb--item-links&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('breadcrumb-links-story')).toBeVisible();
  await expect(
    page.getByRole('link', { name: 'Application Center' })
  ).toBeVisible();
  await expect(page.getByText('An Application')).toBeVisible();

  await page.goto(
    '/iframe.html?id=manual-breadcrumb--custom-separator&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('breadcrumb-separator-story')).toBeVisible();
  await expect(page.getByTestId('breadcrumb-separator-story')).toContainText(
    '>'
  );
});

test('Breadcrumb icon and menu stories 转写 upstream overlay demo @e2e', async ({
  page,
}) => {
  await page.goto(
    '/iframe.html?id=manual-breadcrumb--icon-items&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('breadcrumb-icon-story')).toBeVisible();
  await expect(page.getByText('Application List')).toBeVisible();

  await page.goto(
    '/iframe.html?id=manual-breadcrumb--menu-items&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('breadcrumb-menu-story')).toBeVisible();
  await expect(page.getByText('Ant Design')).toBeVisible();
  await expect(page.getByText('Button')).toBeVisible();
});
