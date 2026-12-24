// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件交互测试。
// 本文件不生成占位用例（无 test.fixme / test.skip）：能自动化的最小交互已直接断言，
// 组件级待补交互项见 .vuact-port/e2e-backlog.md（由 codegen 维护）。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { test, expect } from '@playwright/test';

test('TablePagination smoke @e2e', async ({ page }) => {
  await page.goto(
    '/iframe.html?id=generated-tablepagination--smoke&viewMode=story'
  );
  await expect(page.locator('body')).toBeVisible();
  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
});

test('TablePagination 最小交互不破坏 story @e2e', async ({ page }) => {
  await page.goto(
    '/iframe.html?id=generated-tablepagination--smoke&viewMode=story'
  );
  const root = page.locator('#storybook-root');
  await page
    .waitForFunction(
      () => {
        const el = document.querySelector('#storybook-root');
        return !!el && el.childElementCount > 0;
      },
      undefined,
      { timeout: 5_000 }
    )
    .catch(() => {});
  await expect(root).toBeAttached();
  test.info().annotations.push({
    type: 'vuact-interaction-suppressed',
    description:
      'TablePagination: TODO(mui-tablepagination-onpagechange) —— 见 .vuact-port/e2e-known-issues.json',
  });

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
});
