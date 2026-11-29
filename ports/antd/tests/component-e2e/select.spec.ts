// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件交互测试。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { test, expect } from '@playwright/test';

test('Select Basic 支持受控选择与禁用态 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-select--basic&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('select-basic-story')).toBeVisible();
  await expect(page.getByTestId('select-value-state')).toContainText('lucy');

  await page.getByTestId('select-basic-enabled').getByRole('combobox').click();
  await page.getByTitle('Jack').click();
  await expect(page.getByTestId('select-value-state')).toContainText('jack');
  await expect(
    page.getByTestId('select-basic-disabled').locator('.ant-select')
  ).toHaveClass(/ant-select-disabled/);
});

test('Select SizeAndModes 展示尺寸和多选模式 @e2e', async ({ page }) => {
  await page.goto(
    '/iframe.html?id=manual-select--size-and-modes&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('select-size-story')).toBeVisible();
  await expect(page.getByTestId('select-size-story')).toContainText('Large');
  await expect(page.getByTestId('select-size-story')).toContainText('Default');
  await expect(page.getByTestId('select-size-story')).toContainText('Small');
  await expect(page.getByTitle('a10')).toHaveCount(3);
});

test('Select TagsTokenization 支持逗号分词 @e2e', async ({ page }) => {
  await page.goto(
    '/iframe.html?id=manual-select--tags-tokenization&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('select-tags-story')).toBeVisible();

  await page.getByTestId('select-tags-story').getByRole('combobox').click();
  await page.keyboard.type('alpha,beta,');
  await expect(page.getByTestId('select-tags-story')).toContainText('alpha');
  await expect(page.getByTestId('select-tags-story')).toContainText('beta');
});
