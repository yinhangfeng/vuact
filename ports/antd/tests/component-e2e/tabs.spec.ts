// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件交互测试。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { test, expect } from '@playwright/test';

test('Tabs Basic story 默认激活 Tab 1 并支持切换 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-tabs--basic&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  const root = page.getByTestId('tabs-basic-story');
  await expect(root).toBeVisible();
  await expect(root.getByRole('tab', { name: 'Tab 1' })).toHaveAttribute(
    'aria-selected',
    'true'
  );
  await expect(root.getByText('Content of Tab Pane 1')).toBeVisible();

  await root.getByRole('tab', { name: 'Tab 2' }).click();
  await expect(root.getByRole('tab', { name: 'Tab 2' })).toHaveAttribute(
    'aria-selected',
    'true'
  );
  await expect(page.getByTestId('tabs-active-key')).toHaveText('active: 2');
});

test('Tabs Disabled story 禁用 tab 不可点击 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-tabs--disabled&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  const root = page.getByTestId('tabs-disabled-story');
  await expect(root).toBeVisible();
  const disabledTab = root.getByRole('tab', { name: 'Tab 2' });
  await expect(disabledTab).toHaveAttribute('aria-disabled', 'true');

  await root.getByRole('tab', { name: 'Tab 3' }).click();
  await expect(root.getByRole('tab', { name: 'Tab 3' })).toHaveAttribute(
    'aria-selected',
    'true'
  );
});

test('Tabs SizeAndType story 渲染 small / card 变体 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-tabs--size-and-type&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  const root = page.getByTestId('tabs-size-type-story');
  await expect(root).toBeVisible();
  await expect(root.locator('.ant-tabs-small')).toHaveCount(2);
  await expect(root.locator('.ant-tabs-card')).toHaveCount(1);
});
