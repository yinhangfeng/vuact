// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件交互测试。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { test, expect } from '@playwright/test';

test('TreeSelect Basic story 渲染搜索/占位 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-treeselect--basic&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  const root = page.getByTestId('tree-select-basic-story');
  await expect(root).toBeVisible();
  await expect(root.locator('.ant-select')).toHaveCount(1);
  await expect(root.getByText('Please select')).toBeVisible();
});

test('TreeSelect Checkable story 渲染受控勾选 @e2e', async ({ page }) => {
  await page.goto(
    '/iframe.html?id=manual-treeselect--checkable&viewMode=story'
  );

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  const root = page.getByTestId('tree-select-checkable-story');
  await expect(root).toBeVisible();
  await expect(root.locator('.ant-select-multiple')).toHaveCount(1);
  // 默认 value=['0-0-0']，treeCheckable + SHOW_PARENT 模式下，子节点全选会显示其父节点 'Node1'
  await expect(page.getByTestId('tree-select-checkable-state')).toContainText(
    'value: 0-0-0'
  );
  await expect(root.getByText('Node1', { exact: true })).toBeVisible();
});
