import { expect, test } from '@playwright/test';

test('@vuact/antd Storybook 可以打开', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('body')).toBeVisible();
});
