// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件交互测试。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { test, expect } from '@playwright/test';

test('Calendar manual story 渲染核心内容 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-calendar--basic&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('calendar-manual-story')).toBeVisible();
  await expect(page.getByTestId('calendar-story-marker')).toContainText(
    'Calendar manual coverage'
  );

  await expect(page.getByTestId('calendar-manual-story')).toHaveAttribute(
    'data-testid',
    'calendar-manual-story'
  );
  await expect(page.getByTestId('calendar-manual-story')).toContainText(
    'Calendar'
  );
});

test('Calendar card and select stories 转写 upstream demo @e2e', async ({
  page,
}) => {
  await page.goto('/iframe.html?id=manual-calendar--card-panel&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('calendar-card-story')).toBeVisible();
  await expect(page.getByTestId('calendar-card-story')).toContainText(
    'Card calendar'
  );
  await expect(page.getByTestId('calendar-panel-state')).toContainText('month');

  await page.goto(
    '/iframe.html?id=manual-calendar--selected-date&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('calendar-selected-story')).toBeVisible();
  await expect(page.getByText('You selected date: 2017-01-25')).toBeVisible();
});

test('Calendar events story 转写 upstream notice demo @e2e', async ({
  page,
}) => {
  await page.goto(
    '/iframe.html?id=manual-calendar--event-badges&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('calendar-events-story')).toBeVisible();
  await expect(page.getByText('This is warning event.').first()).toBeVisible();
  await expect(page.getByText('Backlog number')).toBeVisible();
});
