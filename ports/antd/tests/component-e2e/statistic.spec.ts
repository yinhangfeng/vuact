// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件交互测试。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { test, expect } from '@playwright/test';

test('Statistic Basic 展示用户数和余额 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-statistic--basic&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('statistic-basic-story')).toBeVisible();
  await expect(page.getByText('Active Users').first()).toBeVisible();
  await expect(
    page.getByTestId('statistic-basic-story').getByText('112,893').first()
  ).toBeVisible();
  await expect(page.getByText('Account Balance (CNY)')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Recharge' })).toBeVisible();
});

test('Statistic PrecisionValues 展示精度和格式化数值 @e2e', async ({
  page,
}) => {
  await page.goto(
    '/iframe.html?id=manual-statistic--precision-values&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('statistic-precision-story')).toBeVisible();
  await expect(page.getByText('112,893.00')).toBeVisible();
  await expect(page.getByText('93.50%')).toBeVisible();
});

test('Statistic TrendCards 展示趋势卡片 @e2e', async ({ page }) => {
  await page.goto(
    '/iframe.html?id=manual-statistic--trend-cards&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('statistic-trend-story')).toBeVisible();
  await expect(page.getByText('Active')).toBeVisible();
  await expect(page.getByText('11.28%')).toBeVisible();
  await expect(page.getByText('Idle')).toBeVisible();
  await expect(page.getByText('9.30%')).toBeVisible();
});
