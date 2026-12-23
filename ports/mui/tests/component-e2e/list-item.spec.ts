// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件交互测试。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { test, expect } from '@playwright/test';

test('ListItem smoke @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=generated-listitem--smoke&viewMode=story');
  await expect(page.locator('body')).toBeVisible();
  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
});

test.fixme('ListItem open / visible 切换可见性正确', async () => {});
test.fixme('ListItem 点击 mask 或触发器关闭', async () => {});
test.fixme('ListItem 键盘交互（Esc / Tab）符合无障碍预期', async () => {});
