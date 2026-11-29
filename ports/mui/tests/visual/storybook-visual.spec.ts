import { expect, test } from '@playwright/test';

test('@vuact/mui Storybook 可以打开', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('body')).toBeVisible();
});
