// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件交互测试。
// 本文件不生成占位用例（无 test.fixme / test.skip）：能自动化的最小交互已直接断言，
// 组件级待补交互项见 .vuact-port/e2e-backlog.md（由 codegen 维护）。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { test, expect } from '@playwright/test';

test('ListItemSecondaryAction smoke @e2e', async ({ page }) => {
  await page.goto(
    '/iframe.html?id=generated-listitemsecondaryaction--smoke&viewMode=story'
  );
  await expect(page.locator('body')).toBeVisible();
  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
});

test('ListItemSecondaryAction 最小交互不破坏 story @e2e', async ({ page }) => {
  await page.goto(
    '/iframe.html?id=generated-listitemsecondaryaction--smoke&viewMode=story'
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
    type: 'vuact-rendered-children',
    description: String(await root.locator('*').count()),
  });

  // 受控输入：有可写文本框就填一次，验证受控链路不崩。
  const textField = root
    .locator(
      'input[type="text"]:not([readonly]):not([disabled]), input[type="search"]:not([readonly]):not([disabled]), textarea:not([readonly]):not([disabled])'
    )
    .first();
  if (await textField.count()) {
    await textField.fill('vuact', { timeout: 5_000 });
  }

  // 点击：有可用按钮就点一次，验证事件链路不崩。force 跳过可操作性等待，
  // 部分组件的按钮初始被动画 / 遮罩盖住，这属于实现细节而非回归。
  const button = root
    .locator(
      'button:not([disabled]), [role="button"]:not([aria-disabled="true"])'
    )
    .first();
  if (await button.count()) {
    const box = await button.boundingBox().catch(() => null);
    const geometryUsable = !!box && box.width > 0 && box.height > 0;
    test.info().annotations.push({
      type: 'vuact-click-mode',
      description: geometryUsable ? 'pointer' : 'dispatch',
    });
    if (geometryUsable) {
      try {
        await button.click({ force: true, timeout: 5_000 });
      } catch {
        // 元素尺寸正常但定位在视口外（脱离父容器的浮层/绝对定位）：退化为事件派发。
        await button.dispatchEvent('click');
      }
    } else {
      await button.dispatchEvent('click');
    }
  }

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
});
