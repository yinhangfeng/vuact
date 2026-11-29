// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件交互测试。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { test, expect } from '@playwright/test';

test('Carousel manual story 渲染核心内容 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-carousel--basic&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('carousel-manual-story')).toBeVisible();
  await expect(page.getByTestId('carousel-story-marker')).toContainText(
    'Carousel manual coverage'
  );

  await expect(page.getByTestId('carousel-manual-story')).toHaveAttribute(
    'data-testid',
    'carousel-manual-story'
  );
});

test('Carousel slides and autoplay stories 转写 upstream demo @e2e', async ({
  page,
}) => {
  await page.goto(
    '/iframe.html?id=manual-carousel--numbered-slides&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('carousel-slides-story')).toBeVisible();
  await expect(
    page.getByTestId('carousel-slides-story').getByText('Slide 1').first()
  ).toBeVisible();
  await expect(
    page.getByTestId('carousel-slides-story').getByText('Slide 4').first()
  ).toBeVisible();

  await page.goto(
    '/iframe.html?id=manual-carousel--autoplay-slides&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('carousel-autoplay-story')).toBeVisible();
  await expect(page.getByTestId('carousel-autoplay-story')).toContainText(
    'autoplay enabled'
  );
});

test('Carousel arrows and placement story 转写 upstream controls demo @e2e', async ({
  page,
}) => {
  await page.goto(
    '/iframe.html?id=manual-carousel--arrows-and-placement&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('carousel-placement-story')).toBeVisible();
  await expect(page.getByTestId('carousel-dot-placement')).toContainText('top');
  await expect(page.getByRole('button', { name: 'Bottom' })).toBeVisible();
  await expect(page.getByText('arrows enabled')).toBeVisible();

  await page.getByRole('button', { name: 'Bottom' }).click();
  await expect(page.getByTestId('carousel-dot-placement')).toContainText(
    'bottom'
  );
});
