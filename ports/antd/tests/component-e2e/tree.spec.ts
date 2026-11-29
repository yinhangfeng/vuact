// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件交互测试。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { test, expect } from '@playwright/test';

test('Tree Basic story 渲染默认展开/选中/勾选 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-tree--basic&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  const root = page.getByTestId('tree-basic-story');
  await expect(root).toBeVisible();
  await expect(root.locator('.ant-tree')).toHaveCount(1);
  // checkable Tree 渲染 checkbox
  await expect(root.locator('.ant-tree-checkbox').first()).toBeVisible();
  // defaultExpandedKeys=['0-0-0','0-0-1'] 渲染 leaf
  await expect(root.getByText('parent 1', { exact: true })).toBeVisible();
  await expect(
    root.locator('.ant-tree-treenode').filter({ hasText: 'leaf' }).first()
  ).toBeVisible();
});

test('Tree Controlled story 受控展开 @e2e', async ({ page }) => {
  await page.goto('/iframe.html?id=manual-tree--controlled&viewMode=story');

  await expect(page.locator('body')).not.toHaveClass(/sb-show-errordisplay/);
  const root = page.getByTestId('tree-controlled-story');
  await expect(root).toBeVisible();
  await expect(page.getByTestId('tree-controlled-state')).toContainText(
    'expandedKeys: 0-0-0,0-0-1'
  );
  await expect(page.getByTestId('tree-controlled-state')).toContainText(
    'checkedKeys: 0-0-0'
  );
});
