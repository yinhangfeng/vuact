// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件交互测试。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { test, expect } from '@playwright/test';

test('Checkbox manual story 渲染核心内容 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-checkbox--basic&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('checkbox-manual-story')).toBeVisible();
  await expect(page.getByTestId('checkbox-story-marker')).toContainText(
    'Checkbox manual coverage'
  );

  await expect(page.getByTestId('checkbox-manual-story')).toHaveAttribute(
    'data-testid',
    'checkbox-manual-story'
  );
  await expect(page.getByTestId('checkbox-manual-story')).toContainText(
    '同意协议'
  );
  const checkbox = page.getByRole('checkbox').first();
  await expect(checkbox).toBeVisible();
  await checkbox.click();
});

test('Checkbox controlled and disabled stories 转写 upstream demo @e2e', async ({
  page,
}) => {
  await page.goto(
    '/iframe.html?id=manual-checkbox--controlled-basic&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('checkbox-controlled-story')).toBeVisible();
  await expect(page.getByTestId('checkbox-controlled-state')).toContainText(
    'unchecked'
  );

  await page.getByRole('checkbox', { name: 'Checkbox' }).click();
  await expect(page.getByTestId('checkbox-controlled-state')).toContainText(
    'checked'
  );

  await page.goto(
    '/iframe.html?id=manual-checkbox--disabled-states&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('checkbox-disabled-story')).toBeVisible();
  await expect(
    page.getByRole('checkbox', { name: 'disabled unchecked' })
  ).toBeDisabled();
  await expect(
    page.getByRole('checkbox', { name: 'disabled checked' })
  ).toBeDisabled();
});

test('Checkbox check all story 转写 upstream group demo @e2e', async ({
  page,
}) => {
  await page.goto(
    '/iframe.html?id=manual-checkbox--check-all-fruits&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('checkbox-check-all-story')).toBeVisible();
  await expect(page.getByTestId('checkbox-selected-list')).toContainText(
    'Apple, Orange'
  );

  await page.getByRole('checkbox', { name: 'Check all' }).click();
  await expect(page.getByTestId('checkbox-selected-list')).toContainText(
    'Apple, Pear, Orange'
  );
});
