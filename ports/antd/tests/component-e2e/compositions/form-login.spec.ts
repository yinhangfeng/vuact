import { test, expect } from '@playwright/test';

test('FormLogin 组合用例渲染并提交表单 @e2e', async ({ page }) => {
  await page.goto(
    '/iframe.html?id=manual-compositions-formlogin--basic&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  const root = page.getByTestId('form-login-composition');
  await expect(root).toBeVisible();

  // 各字段渲染
  await expect(root.locator('input[type="text"]').first()).toHaveValue(
    'demo@example.com'
  );
  await expect(root.locator('.ant-input-number-input')).toHaveValue('28');

  // 提交后状态摘要更新
  await root.getByRole('button', { name: 'Submit' }).click();
  await expect(page.getByTestId('form-login-state')).toContainText(
    'demo@example.com'
  );
  await expect(page.getByTestId('form-login-state')).toContainText('"age":28');
  await expect(page.getByTestId('form-login-state')).toContainText(
    '"role":"admin"'
  );
});
