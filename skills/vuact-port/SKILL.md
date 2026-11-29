---
name: vuact-port
description: 将 React UI 库接入 vuact 主仓 ports/ 工作区，生成 @vuact/<lib> 适配包，并完成 scaffold、codegen、AI 语义审阅、全组件测试矩阵、Storybook stories、L1-L4 质量门禁和覆盖率报告。当用户要求接入 antd/MUI/Arco/Semi 等 React UI 库、新增 ports/<lib>、生成适配包、完善 port 测试或 Storybook 验收时必须使用。
---

# vuact-port

## 触发条件

当用户要求“把某个 React UI 库包装成 Vuact 适配包”“新增一个 `ports/<lib>` 包”“接入 antd/MUI/Arco/Semi 到 vuact”时使用本 skill。

## 环境契约

- 当前工作目录必须是 vuact 主仓根目录。
- 适配包必须放在 `ports/<lib>`。
- 核心运行时继续放在 `packages/*`，不要把 UI 适配包放进 `packages/*`。
- 默认只生成本地可 review 变更，不自动创建 MR/PR，不自动发布 npm 包。
- `src/hints.ts` 只是 codegen 覆盖输入，不是运行时集中配置源。
- `port:scaffold` 必须使用 `port-tools/scaffold/template/` 中的 EJS 模板生成项目骨架。
- 新 port 的 Storybook、测试入口和 `.vuact-port` 元数据骨架由 EJS 模板统一提供；如果缺失，优先修模板或 scaffold 脚本，不在 skill 中维护第二份清单。
- Storybook 必须运行在 Vuact runtime 之上：`.storybook/main.ts` 通过 `optimizeDeps.exclude` + alias 把 `react`、`react-dom`、`react/jsx-runtime`、`react/jsx-dev-runtime`、`react-dom/client`、`react-dom/server`、`react-dom/test-utils` 解析到 vuact / vuact-dom；`.storybook/preview.ts` 在最顶部按 `vuact/setup-scheduler` → `vuact/setup-renderer` → `vuact-dom/register-dom-components` 顺序初始化 runtime；默认不启用 `@storybook/addon-docs`（docs preview 会重新引入原生 react-dom）。这些规则由 scaffold 模板和 codegen 维护，发现 port 与目标状态不一致时优先修模板或 codegen，不在 skill 中维护副本。

## 固定流程

1. 运行 scaffold：

   ```bash
   pnpm port:scaffold -- --port <lib> --source <source-package>
   ```

   这一步负责创建 `ports/<lib>` 的项目骨架，并在模板渲染完成后执行 `pnpm install` 同步 workspace 依赖。模板已经把目标 React UI 库同时写入 `peerDependencies` 和 `devDependencies`：`peerDependencies` 面向最终用户，`devDependencies` 供当前 workspace 的 codegen、build、L2/L3/L4 解析和运行。

   拆出来写是为了在目录、包名、模板渲染或 install 失败时可以单独定位问题；从用户目标看，它是“初始化 port”的第一段。scaffold 输出来自 `port-tools/scaffold/template/` 的 EJS 模板。skill 只依赖模板约定的目录骨架；如果 `.storybook/`、`stories/`、`tests/` 或 `.vuact-port/` 缺失，应回到模板或 scaffold 脚本修复，而不是在 skill 中补一套结构。

2. 运行 codegen：

   ```bash
   pnpm port:codegen -- --port <lib>
   ```

   这一步基于 scaffold 生成的 `.vuact-port/config.json` 读取目标库和约定路径，生成第一版可审阅产物，包括 wrapper、re-export、manifest、case manifest、generated tests 和 generated stories。它是 AI 语义审阅前的“初稿生成”，不要求一次性完全正确；后续修正应回写到 hints、overrides 或 export hints，再通过二次 codegen 固化。

3. AI 语义审阅与修正：

   - 读取 `.vuact-port/meta.json` 中的 `needsManualReview`。
   - 读取 `.vuact-port/export-manifest.json`、`.vuact-port/case-manifest.json`、`.vuact-port/review-cases.json` 和 `.vuact-port/known-diffs.json`。
   - 检查 `src/components/**` 的 `r2v` wrapper 是否符合组件语义。
   - 检查组件 wrapper 是否已内联最终 `R2VOptions`；不应在运行时集中 `import hints from '../hints'`。
   - 根据目标库 `.d.ts` 与官方文档主动识别受控组件模式，并补齐或修正 `vuePropsTransformConfig`。
   - `value/onChange` 默认推断为 `modelValue` / `onUpdate:modelValue`。
   - `checked/onChange` 默认推断为 `checked` / `onUpdate:checked`。
   - `open/onOpenChange` 默认推断为 `open` / `onUpdate:open`。
   - 多参数或复合对象回调不得静默推断为简单 `v-model`，必须标记 `needsManualReview` 或写入 known-diff。
   - 检查 `src/reexports/**`、`src/index.ts`、子路径入口和 `package.json.exports` 是否完整。
   - 必要时更新 `src/hints.ts`、`src/overrides/**` 或 `.vuact-port/export-hints.ts`；`src/hints.ts` 只作为 codegen 覆盖输入。
   - 不把长期修复直接写进 `tests/generated/**`、`stories/generated/**` 或 generated wrapper；这些产物必须由 codegen 复现。
   - 任意 unsupported 或 known-diff 都必须同步 README。

4. 二次 codegen：

   ```bash
   pnpm port:codegen -- --port <lib>
   ```

   AI 审阅修正 hints、overrides、export hints、known-diffs 或 README 后，必须重新运行 codegen，确保 wrapper、re-export、`tests/generated/**`、`stories/generated/**`、visual spec 和 `.vuact-port/*` 元数据与最终输入一致。

5. 生成全组件测试矩阵：

   - 基于 `.vuact-port/meta.json`、`.vuact-port/export-manifest.json` 和推断出的组件 spec 生成测试用例。
   - 所有组件都必须进入测试矩阵，至少有一个 smoke case。
   - 使用 `Vitest + jsdom + @vue/test-utils` 生成 L2 行为测试。
   - 能安全推断的组件必须生成 `v-model`、event、slot、子组件挂载测试。
   - 不能安全推断的组件必须进入 `.vuact-port/review-cases.json`，并在 README 或 known-diff 中说明。

6. 生成全组件 Storybook：

   - 使用 Storybook 作为唯一组件可视化验收入口，不再生成 playground。
   - 所有组件都必须有 story，至少一个 smoke story。
   - 能安全推断的组件必须生成交互 story，覆盖 `v-model`、event、slot、open/checked/value 等语义。
   - 复杂组件可以生成 manual story 占位，但必须带 `needsManualReview` 原因。
   - Storybook stories 与测试矩阵应共用同一份 case manifest，避免两套覆盖逻辑。

7. 运行 L1-L4 质量门禁：

   ```bash
   pnpm -F @vuact/<lib> test
   ```

   当需要在仓库根目录一次性验收当前所有 port 时，运行：

   ```bash
   pnpm test:ports
   ```

   `pnpm test:ports` 是完整 port 验收入口，会通过 `ports/*` workspace 自动发现并串行执行当前所有 port 的包级 `test` 脚本，因此会覆盖 L1、L2、L3 与 L4；它会运行 Storybook build / Playwright，并可能产生 `dist`、`storybook-static`、`playwright-report`、`test-results` 等运行产物。根 `pnpm check` 不包含 `test:ports`，仍保持轻量的格式化、类型检查和非 vuact Vitest 门禁。

   - L1 静态契约层：生成物结构正确，wrapper/re-export/package exports 合法。
   - L2 jsdom 行为层：Vue 使用语义正确，`v-model`、事件、slot、子组件可用。
   - L3 浏览器视觉层：Storybook 能构建，stories 可打开，Playwright 视觉/交互验证通过或记录 known-diff；codegen 生成的 `tests/visual/storybook-vuact-runtime.spec.ts` 必须通过，确认 `.storybook/main.ts` 与 `preview.ts` 持续符合 Vuact runtime 契约且 iframe 不再加载原始 React resource。
   - L4 发布完整性层：官方公开导出面、coverage、unsupported、known-diff、README、package exports 完整一致。
   - Beta 默认允许 temporary 项作为 review 阻塞材料；GA 模式下 `unsupported-temporary` 和 `known-diff-temporary` 必须阻塞。

   也可以按层级单独运行已有 port 的验证：

   ```bash
   pnpm port:test l1 --port ports/<lib>
   pnpm --dir ports/<lib> test:l2
   pnpm --dir ports/<lib> test:l3
   pnpm port:test l4 --port ports/<lib>
   ```

8. 输出结果：

   - 输出 L1-L4 测试结果和覆盖率报告路径。
   - 输出 `.vuact-port/review-cases.json`、`.vuact-port/known-diffs.json` 和 `.vuact-port/coverage-report.md`。
   - 输出 Storybook 构建结果或 `pnpm --dir ports/<lib> storybook` 预览入口。
   - 输出 unsupported、known-diff、review-cases 数量和 README 边界说明位置。
   - 不生成单独的 review summary；测试报告、coverage report 和 Storybook 即为 review 材料。

## 组件测试样板与 AI 补充流程

每个 port 的测试目录所有权按以下矩阵划分，AI 与人工修改时必须遵守：

| 目录 | 所有权 | 写入策略 | 允许人工 / AI 修改 |
| --- | --- | --- | --- |
| `tests/generated/**` | codegen 完全所有 | 每次 codegen 强制覆盖 | 否 —— 任何调整必须回 `port-tools/codegen` |
| `tests/visual/**` | codegen 完全所有 | 每次 codegen 强制覆盖 | 否 —— 包含 Storybook runtime 契约用例 |
| `tests/component/**` | codegen 首次生成 | only-if-missing，已存在则跳过 | 是 —— AI / 人工补充组件级 vitest 行为 |
| `tests/component-e2e/**` | codegen 首次生成（仅 overlay） | only-if-missing，已存在则跳过 | 是 —— AI / 人工补充 Playwright 浮层交互 |

样板生成规则：

- `tests/component/<kebab>.spec.ts` 由 `emitComponentScaffold` 生成，文件顶部含中文“由 codegen 首次生成、后续不覆盖”注释；smoke 默认退化为 `it.todo('能独立挂载')`，并按 case manifest 为 `model` / `event` / `slot` / `namespace` 各类挂出 `it.todo`。namespace 子件归并到主件 spec，避免重复文件。
- `tests/component-e2e/<kebab>.spec.ts` 由 `emitComponentE2eScaffold` 生成，仅当组件被 `needsE2e` 命中（组件名匹配 `Modal/Dialog/Drawer/Tooltip/Popover/Popconfirm/Notification/Message/Alert/Toast`，或存在 `open/visible/show` 等布尔 prop / `OpenChange` 类事件）时才写入；可通过 `src/hints.ts` 中的 `forceE2e` / `skipE2e` 显式覆盖。
- `tests/component-e2e/**` 必须使用 `test.fixme(title, async () => {})` 而不是 `test.todo`（Playwright 没有 `test.todo`），否则 L3 会在运行期报 `test.todo is not a function`。
- vitest 与 Playwright 在样板里都不得断言失败：`it.todo` / `test.fixme` 在报告中分别记为 todo / skipped，AI 在补充断言前样板必须保持绿。

AI / 人工补充测试时的硬规则：

- 只允许在 `tests/component/**` 与 `tests/component-e2e/**` 中扩写断言；禁止修改 `tests/generated/**` 与 `tests/visual/**`。
- 补 vitest mount 断言时注意 vuact + jsdom + React 函数式组件存在 frozen element 问题（`Cannot add property _$vnode_props, object is not extensible`）；如果某组件确实无法独立挂载，保留 `it.todo` 并在 known-diff 中记录原因，不得将失败用例改成绿色或静默删除。
- 必填 props 必须由人工 / AI 提供合理值后再补 mount 断言；样板会在注释中提示需要补的 props 列表。
- 如果发现样板规则不合理（例如某个 overlay 组件应跳过 e2e、或 smoke 应升级为真实 mount），必须回到 `port-tools/codegen` 修改 `createComponentScaffoldSource` / `createComponentE2eScaffoldSource` / `needsE2e`，再重跑 `pnpm port:codegen`，禁止仅在 port 内打补丁。
- 二次 codegen 不会覆盖已存在的 component / component-e2e 样板；如果需要让 codegen 重新写入新版样板，必须先删除目标文件再跑 codegen。

## 质量门禁

- L1 静态契约层必须通过：wrapper 存在、调用 `r2v`、内联最终 `R2VOptions`、不运行时读取 `src/hints.ts`、re-export 和 package exports 存在。
- L2 jsdom 行为层必须通过；确实无法对齐时必须记录 `known-diff`，`known-diff-temporary` 阻塞 GA。
- L3 Storybook/浏览器视觉层必须通过；Beta 可用 `known-diff-temporary` 暂存，GA 不允许遗留临时差异。
- L4 发布完整性层必须通过：官方公开导出面、`ExportManifest`、`package.json.exports`、入口文件、README 和 coverage report 必须一致。
- `unsupported-temporary` 必须有关联 issue 或 TODO。
- `unsupported-by-design` 必须有设计原因。
- `known-diff-temporary` 必须有关联 issue 或 TODO。
- `known-diff-by-design` 必须说明用户影响。
- README 必须包含兼容性边界章节。
- 所有组件都必须出现在测试矩阵和 Storybook stories 中，不能静默跳过。

## 失败兜底

- L1 失败时，优先修 `src/hints.ts`、`src/overrides/**` 或 wrapper 生成逻辑。
- 如果 wrapper 缺少明显的 `vuePropsTransformConfig`，优先补 codegen 推断或 `src/hints.ts` 覆盖，而不是要求用户手写每个组件。
- L2 失败时，优先修 props transform、event、slot、子组件语义；无法安全判断时记录 review case 或 known-diff。
- L3 失败时，优先修 Storybook story、样式引入、theme/locale 配置或浏览器交互；视觉差异必须记录用户影响。
- L4 失败时，优先补齐公开导出；确实不能支持时才写入 `.vuact-port/export-hints.ts` 并同步 README。
- AI 审阅修正后必须再次运行 codegen；不要把 generated 产物作为长期人工修复入口。
- GA 验收时，`unsupported-temporary` 和 `known-diff-temporary` 均为阻塞项。
- 测试矩阵或 Storybook 缺组件时，不允许通过最终验收。

## 禁止事项

- 不自动提交代码。
- 不自动创建 MR/PR。
- 不自动发布 npm 包。
- 不静默删除目标库官方公开导出。
- 不生成 playground 作为验收入口。
- 不生成单独的 review summary 作为固定产物。
- 不为了通过测试而把复杂组件静默排除在测试矩阵或 Storybook 外。
