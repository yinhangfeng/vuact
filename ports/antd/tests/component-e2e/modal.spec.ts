// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件交互测试。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { test, expect } from '@playwright/test';

test('Modal manual story 渲染核心内容 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-modal--basic&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await expect(page.getByTestId('modal-basic-story')).toBeVisible();
  await expect(page.getByTestId('modal-open-state')).toContainText('closed');

  await page.getByRole('button', { name: 'Open Modal' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page.getByText('Basic Modal')).toBeVisible();
  await expect(page.getByText('Some contents...').first()).toBeVisible();

  await page.getByRole('button', { name: 'Cancel' }).click();
  await expect(page.getByTestId('modal-open-state')).toContainText('closed');
});

test('Modal 支持异步确认状态 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-modal--async-loading&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await page
    .getByRole('button', { name: 'Open Modal with async logic' })
    .click();
  await expect(
    page.getByRole('dialog').getByText('Content of the modal')
  ).toBeVisible();

  await page.getByRole('button', { name: 'OK' }).click();
  await expect(page.getByTestId('modal-async-state')).toContainText(
    'The modal will be closed after two seconds'
  );
});

test('Modal 支持自定义底部按钮属性 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-modal--button-props&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  await page
    .getByRole('button', { name: 'Open Modal with customized button props' })
    .click();

  await expect(page.getByRole('button', { name: 'OK' })).toBeDisabled();
  await expect(page.getByRole('button', { name: 'Cancel' })).toBeDisabled();
  await expect(page.getByText('Disabled footer actions')).toBeVisible();
});
