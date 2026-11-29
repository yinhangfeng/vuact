# MUI 适配包生成问题与修改计划

## 目标

- 生成 `ports/mui` 适配包，包名为 `@vuact/mui`，源 React UI 库为 `@mui/material`。
- 首轮范围聚焦 `@mui/material` 主入口和可追踪的公开导出，不扩展到 `@mui/icons-material`、`@mui/lab` 或 MUI X。
- 每个生成阶段结束后检查产物合理性；若发现问题，先记录判断、影响与修改计划，再继续修正。
- 遵守 `vuact-port` 流程：scaffold、codegen、AI 语义审阅、二次 codegen、全组件测试矩阵、Storybook 与 L1-L4 质量门禁。

## 阶段记录

### 1. 接入设计

- 决策：使用 `pnpm port:scaffold -- --port mui --source @mui/material` 生成 `ports/mui`，发布包名由模板推导为 `@vuact/mui`。
- 依赖边界：`@mui/material` 依赖 Emotion 样式引擎，首轮需要在 `ports/mui/package.json` 中补齐 `@emotion/react`、`@emotion/styled` 与必要 peer/dev 依赖。
- 导出策略：主入口 `.` 中的组件导出走 `r2v`；hooks、工具函数、样式系统、theme 工具和非组件值走 `reexport`；deep exports 首轮按可审计规则标记为 `unsupported-temporary` 或逐项 re-export，避免生成不可控的大量 stub。
- 行为语义：在 `src/hints.ts` 中补齐高置信度受控组件映射，例如 `value/onChange`、`checked/onChange`、`open/onClose` 或 `open/onOpen`；多参数回调进入 review case，不静默映射。
- 验收：最终运行 `pnpm -F @vuact/mui test` 覆盖 L1-L4，并运行 `pnpm check` 作为仓库最低门禁。

### 2. scaffold

- 命令：`pnpm port:scaffold -- --port mui --source @mui/material`
- 结果：已创建 `ports/mui` 骨架，但模板后置 `pnpm install` 因 frozen lockfile 失败。
- 产物判断：骨架整体合理，已包含 `package.json`、`.vuact-port/config.json`、`src/hints.ts`、`src/index.ts`、Storybook、Vitest、Playwright、Vite 配置与基础测试目录。
- 问题：`pnpm-lock.yaml` 尚未同步 `ports/mui/package.json` 的新增依赖，导致 workspace install 被阻断。
- 影响：后续 `port:codegen` 需要解析 `@mui/material` 包，若依赖未安装或锁文件未更新，生成和测试会失败。
- 修改计划：先在 `ports/mui/package.json` 补齐 `@emotion/react`、`@emotion/styled` 作为 optional peer 和 dev dependency，然后运行 `pnpm install --no-frozen-lockfile` 同步 workspace 锁文件。
- 修复结果：已补齐 Emotion peer/dev 依赖并成功运行 `pnpm install --no-frozen-lockfile`；输出中仅保留仓库既有 TypeScript peer dependency warning。

### 3. 首次 codegen 与导出分类

- 命令：`pnpm port:codegen -- --port mui`
- 结果：首次 codegen 只生成 1 个主入口 re-export，组件数为 0。
- 产物判断：不合理。MUI 是组件库，主入口不应退化为原始 React 包直通。
- 问题：`@mui/material` 根入口导出数量较多，且 codegen 无法自动判断哪些值需要 `r2v`。
- 修改计划：从 `@mui/material/index.d.ts` 读取 `export { default as X }` 并结合运行时导出列表生成 `.vuact-port/export-hints.ts`；大写组件名和明确 Provider 走 `r2v`，hooks、工具函数、类名对象和 theme 工具走 `reexport`。
- 修复结果：二次 codegen 生成 130 个组件 wrapper、335 个 re-export、130 个 smoke case、25 个 model case 和 25 个 event case。

### 4. AI 语义审阅

- 检查项：wrapper 是否调用 `r2v`、是否内联最终 `R2VOptions`、是否运行时读取 `src/hints.ts`、受控组件是否覆盖 Vue 侧模型语义。
- 结果：wrapper 未运行时读取 `src/hints.ts`；但 MUI 类型声明结构无法被当前自动推断器识别，初始受控组件映射为空。
- 修改计划：在 `ports/mui/src/hints.ts` 补充高置信度映射：
  - `TextField`、`Input`、`InputBase`、`FilledInput`、`OutlinedInput`、`NativeSelect`、`Select` 使用 `modelValue` / `onUpdate:modelValue` 映射 `value` / `onChange`。
  - `Checkbox`、`Radio`、`Switch` 使用 `checked` / `onUpdate:checked`。
  - `Dialog`、`Drawer`、`Menu`、`Modal`、`Popover`、`Snackbar`、`SpeedDial`、`Tooltip` 使用 `open` 与 `onClose -> false`，并记录非标准 open 回调 review case。
  - `Autocomplete`、`Rating`、`Slider`、`Tabs`、`ToggleButtonGroup`、`Pagination` 使用第二参数更新模型，其中 `Autocomplete` 记录多参数回调 review case。
- 修复结果：`.vuact-port/review-cases.json` 记录 9 个 review case；case manifest 覆盖 130 个组件。

### 5. MUI 样式工具 known-diff

- 问题：`css`、`keyframes`、`styled` 从 `@mui/material` 根入口直连 re-export 时，Storybook iframe 中触发 `ReferenceError: css is not defined`。
- 影响：只要 `src/reexports/index.ts` 暴露这些样式工具，所有 generated story 都会因根入口加载失败而进入 Storybook errordisplay。
- 修改计划：首轮不暴露这 3 个根入口样式工具，写入 `.vuact-port/known-diffs.json` 的 `root-style-helpers` temporary known-diff，并在 README 中说明用户影响。
- 修复结果：L3 不再因 `css is not defined` 失败；README 明确说明用户暂时不能从 `@vuact/mui` 根入口导入 `css`、`keyframes`、`styled`。

### 6. component-e2e story id 修复

- 问题：`tests/component-e2e/**` 样板使用 kebab story id，例如 `generated-alert-title--smoke`，但 Storybook 的 generated title 为 `Generated/AlertTitle`，实际 id 是 `generated-alerttitle--smoke`。
- TDD 过程：先在 `port-tools/codegen/src/codegen.test.js` 增加 `AlertTitle` 断言并观察失败，再修改 `createComponentE2eScaffoldSource` 复用 `toStorybookId('Generated/<Name>', 'Smoke')`。
- 修复结果：`pnpm exec vitest --run port-tools/codegen/src/codegen.test.js` 通过，MUI 删除并重建 `tests/component-e2e/**` 后 L3 可打开 PascalCase 组件 stories。

### 7. README 与覆盖率

- README 已记录：
  - `@mui/material` 主入口 Beta 支持范围。
  - 130 个组件 wrapper。
  - 154 个 `unsupported-temporary` deep import。
  - 9 个 review case。
  - 1 个 temporary known-diff。
- 覆盖率报告：`ports/mui/.vuact-port/coverage-report.md`。

### 8. 最终验证

- `pnpm port:test l1 --port ports/mui`：通过。
- `pnpm --dir ports/mui test:l2`：178 passed / 132 todo。
- `CI=1 pnpm --dir ports/mui test:l3`：206 passed / 45 skipped。
- `pnpm port:test l4 --port ports/mui`：通过，生成 coverage report。
- `pnpm -F @vuact/mui build`：通过，`dist/index.js` 34.66 kB，dts 生成无诊断。
- `pnpm -F @vuact/mui test`：完整 L1-L4 通过。
- `pnpm exec vitest --run port-tools/codegen/src/codegen.test.js`：29 passed。

### 9. 遗留风险

- `root-style-helpers` 为 temporary known-diff：`css`、`keyframes`、`styled` 暂不从 `@vuact/mui` 根入口暴露，后续应为 per-export custom re-export source 或样式入口策略补 toolchain 能力。
- 154 个 deep import 仍为 `unsupported-temporary`，Beta 可接受；GA 前需要逐入口分析并决定 r2v、re-export 或 by-design unsupported。
- 9 个 review case 需要后续人工补充更细的真实交互断言，当前 component-e2e 中相关复杂交互仍以 `test.fixme` 保留。
