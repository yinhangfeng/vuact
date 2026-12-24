# E2E backlog

> 由 `port-tools/codegen` 生成，勿手改（改动请回 codegen 模板）。

**口径**：`tests/component-e2e/*.spec.ts` 里只有**可执行**用例（smoke + 最小交互），
不再有 `test.fixme` 空占位。所以 `playwright test` 的 skipped 计数只反映真实跳过。

- 组件总数：131
- 有 backlog 项的组件：8
- backlog 条目：24

## 待补交互项

| 组件 | 待补项 | 为什么不能自动生成 | 落点 |
|---|---|---|---|
| Dialog | open / visible 切换可见性正确 | 需要组件级「受控可见性 prop + 可见性判定口径」，导出签名里没有 | `tests/component-e2e/dialog.spec.ts` |
| Dialog | 点击 mask 或触发器关闭 | 需要组件级遮罩 / 触发器选择器与关闭语义 | `tests/component-e2e/dialog.spec.ts` |
| Dialog | 键盘交互（Esc / Tab）符合无障碍预期 | 需要组件级焦点管理与键盘契约 | `tests/component-e2e/dialog.spec.ts` |
| Drawer | open / visible 切换可见性正确 | 需要组件级「受控可见性 prop + 可见性判定口径」，导出签名里没有 | `tests/component-e2e/drawer.spec.ts` |
| Drawer | 点击 mask 或触发器关闭 | 需要组件级遮罩 / 触发器选择器与关闭语义 | `tests/component-e2e/drawer.spec.ts` |
| Drawer | 键盘交互（Esc / Tab）符合无障碍预期 | 需要组件级焦点管理与键盘契约 | `tests/component-e2e/drawer.spec.ts` |
| Menu | open / visible 切换可见性正确 | 需要组件级「受控可见性 prop + 可见性判定口径」，导出签名里没有 | `tests/component-e2e/menu.spec.ts` |
| Menu | 点击 mask 或触发器关闭 | 需要组件级遮罩 / 触发器选择器与关闭语义 | `tests/component-e2e/menu.spec.ts` |
| Menu | 键盘交互（Esc / Tab）符合无障碍预期 | 需要组件级焦点管理与键盘契约 | `tests/component-e2e/menu.spec.ts` |
| Modal | open / visible 切换可见性正确 | 需要组件级「受控可见性 prop + 可见性判定口径」，导出签名里没有 | `tests/component-e2e/modal.spec.ts` |
| Modal | 点击 mask 或触发器关闭 | 需要组件级遮罩 / 触发器选择器与关闭语义 | `tests/component-e2e/modal.spec.ts` |
| Modal | 键盘交互（Esc / Tab）符合无障碍预期 | 需要组件级焦点管理与键盘契约 | `tests/component-e2e/modal.spec.ts` |
| Popover | open / visible 切换可见性正确 | 需要组件级「受控可见性 prop + 可见性判定口径」，导出签名里没有 | `tests/component-e2e/popover.spec.ts` |
| Popover | 点击 mask 或触发器关闭 | 需要组件级遮罩 / 触发器选择器与关闭语义 | `tests/component-e2e/popover.spec.ts` |
| Popover | 键盘交互（Esc / Tab）符合无障碍预期 | 需要组件级焦点管理与键盘契约 | `tests/component-e2e/popover.spec.ts` |
| Snackbar | open / visible 切换可见性正确 | 需要组件级「受控可见性 prop + 可见性判定口径」，导出签名里没有 | `tests/component-e2e/snackbar.spec.ts` |
| Snackbar | 点击 mask 或触发器关闭 | 需要组件级遮罩 / 触发器选择器与关闭语义 | `tests/component-e2e/snackbar.spec.ts` |
| Snackbar | 键盘交互（Esc / Tab）符合无障碍预期 | 需要组件级焦点管理与键盘契约 | `tests/component-e2e/snackbar.spec.ts` |
| SpeedDial | open / visible 切换可见性正确 | 需要组件级「受控可见性 prop + 可见性判定口径」，导出签名里没有 | `tests/component-e2e/speed-dial.spec.ts` |
| SpeedDial | 点击 mask 或触发器关闭 | 需要组件级遮罩 / 触发器选择器与关闭语义 | `tests/component-e2e/speed-dial.spec.ts` |
| SpeedDial | 键盘交互（Esc / Tab）符合无障碍预期 | 需要组件级焦点管理与键盘契约 | `tests/component-e2e/speed-dial.spec.ts` |
| Tooltip | open / visible 切换可见性正确 | 需要组件级「受控可见性 prop + 可见性判定口径」，导出签名里没有 | `tests/component-e2e/tooltip.spec.ts` |
| Tooltip | 点击 mask 或触发器关闭 | 需要组件级遮罩 / 触发器选择器与关闭语义 | `tests/component-e2e/tooltip.spec.ts` |
| Tooltip | 键盘交互（Esc / Tab）符合无障碍预期 | 需要组件级焦点管理与键盘契约 | `tests/component-e2e/tooltip.spec.ts` |

## 已知交互缺陷（动作被抑制）

> 来源：`.vuact-port/e2e-known-issues.json`。这些组件的交互用例只断言「挂载 + 初始渲染
> 无错误」，不执行点击/输入动作 —— 因为动作本身会崩，跑一次红一次，红的原因是人已知的
> 组件缺陷而不是回归。修好缺陷后从 json 里删除该项并重跑 codegen，完整交互用例会自动恢复。

| 组件 | 影响 | 登记原因 | issue |
|---|---|---|---|
| TablePagination | 用户点击 TablePagination 的「上一页/下一页」会抛错，翻页不可用。 | 点击翻页按钮抛 `TypeError: l is not a function`：MUI TablePaginationActions 内部调用的 onPageChange 为 undefined，vuact 桥接没有透传 TablePagination 的默认翻页处理器。 | `TODO(mui-tablepagination-onpagechange)` |

## 已经自动化覆盖的部分

每个组件的 `tests/component-e2e/<component>.spec.ts`：

1. `smoke`：story 能打开且不进入 `sb-show-errordisplay` 错误态；
2. `最小交互不破坏 story`：有可写文本框则填一次（不断言最终值，受控组件的值由 props
   决定），有按钮则点击一次（几何不可点则派发 DOM click），最后确认没有进入错误态。

补完某一项后：在 spec 里加真实用例，并从本表删除对应行（或改为「已覆盖」）。
