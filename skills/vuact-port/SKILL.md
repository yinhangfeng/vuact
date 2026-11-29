---
name: vuact-port
description: 将 React UI 库接入 vuact 主仓 ports/ 工作区，生成 @vuact/<lib> 适配包，并完成 source repository 记录、upstream 同步、组件证据索引、scaffold、codegen、AI 语义审阅、基线测试 / Storybook scaffold、L1-L4 质量门禁和覆盖率报告；Storybook scaffold/codegen 必须面向 r2v 后的 Vue 组件与真实 Vue TSX 写法，不能把 React createElement 或 h() 空壳当作最终 story。当用户要求接入 antd/MUI/Arco/Semi 等 React UI 库、新增 ports/<lib>、生成适配包或完成 port 基线验收时必须使用；如果用户明确要求把空壳 stories/tests/e2e 补成真实组件验收，应转用 vuact-port-tests。
---

# vuact-port

## 触发条件

当用户要求“把某个 React UI 库包装成 Vuact 适配包”“新增一个 `ports/<lib>` 包”“接入 antd/MUI/Arco/Semi 到 vuact”时使用本 skill。

## 环境契约

- 当前工作目录必须是 vuact 主仓根目录。
- 适配包必须放在 `ports/<lib>`。
- 核心运行时继续放在 `packages/*`，不要把 UI 适配包放进 `packages/*`。
- 默认只生成本地可 review 变更，不自动创建 MR/PR，不自动发布 npm 包。
- 新 port 必须显式提供 source package 的原始仓库地址，并记录到 `.vuact-port/config.json` 的 `sourceRepository`。
- `.vuact-port/upstream/` 是由 `port:upstream sync` 维护的本地缓存，必须保持 gitignored；`.vuact-port/upstream-index.md` 是可提交证据产物。
- `src/hints.ts` 只是 codegen 覆盖输入，不是运行时集中配置源。
- `port:scaffold` 必须使用 `port-tools/scaffold/template/` 中的 EJS 模板生成项目骨架。
- 新 port 的 Storybook、测试入口和 `.vuact-port` 元数据骨架由 EJS 模板统一提供；如果缺失，优先修模板或 scaffold 脚本，不在 skill 中维护第二份清单。
- Storybook 必须运行在 Vuact runtime 之上：`.storybook/main.ts` 通过 `optimizeDeps.exclude` + alias 把 `react`、`react-dom`、`react/jsx-runtime`、`react/jsx-dev-runtime`、`react-dom/client`、`react-dom/server`、`react-dom/test-utils` 解析到 vuact / vuact-dom；`.storybook/preview.ts` 在最顶部按 `vuact/setup-scheduler` → `vuact/setup-renderer` → `vuact-dom/register-dom-components` 顺序初始化 runtime；默认不启用 `@storybook/addon-docs`（docs preview 会重新引入原生 react-dom）。这些规则由 scaffold 模板和 codegen 维护，发现 port 与目标状态不一致时优先修模板或 codegen，不在 skill 中维护副本。
- L2 Vitest 也必须运行在 Vuact runtime 之上：`vitest.config.ts` 应包含 React/Vuact alias、`optimizeDeps.exclude: ['react', 'react-dom']`、`ssr.noExternal` 覆盖 React UI 库依赖族，并对默认解析到 CJS 的依赖补 ESM 根入口 alias（例如 AntD 的 `@ant-design/cssinjs`、`@ant-design/cssinjs-utils`、`@rc-component/util`、`@emotion/hash`）。遇到 `Invalid hook call` 时先确认依赖是否仍从 `react/cjs/react.development.js` 进入，而不是直接标记为长期 runtime 限制。
- Storybook stories 与人工测试必须体现 port 的目标使用方式：React UI 库组件已经由 `r2v` 包装为 Vue 组件，因此 stories / component tests / component-e2e 应从 `ports/<lib>/src` 或包入口导入 port 后组件，用 Vue 侧 API、Vue reactivity 和 Vue TSX/slot 写法表达；不要在人工 stories 中重新 `import { createElement } from 'react'` 或直接 `from '<source-package>'` 构造 React 组件树来绕过 port。
- 直接 ReactNode prop、element prop、render prop 和 default children 应优先沉淀为 wrapper hints 或 codegen 能力：使用 `slotsTransformConfig.<prop>.elementProp`、`transformVNode` 和必要的 `unwrapSingle` 暴露 Vue slot API。`vNodeToElement` 只用于 `items[]`、`treeData[]`、`options[]`、普通 callback 返回值等 r2v 无法通过 slot 名称识别的间接字段；禁止用它替代本应存在的 direct prop slot transform。

## 固定流程

1. 运行 scaffold：

   ```bash
   pnpm port:scaffold -- --port <lib> --source <source-package> --source-repo <git-url>
   ```

   这一步负责创建 `ports/<lib>` 的项目骨架，并在模板渲染完成后执行 `pnpm install` 同步 workspace 依赖。`--source-repo` 是必填项，用于记录 source package 的原始仓库地址，后续 upstream 同步和组件证据索引都以该地址为准。模板已经把目标 React UI 库同时写入 `peerDependencies` 和 `devDependencies`：`peerDependencies` 面向最终用户，`devDependencies` 供当前 workspace 的 codegen、build、L2/L3/L4 解析和运行。

   拆出来写是为了在目录、包名、模板渲染或 install 失败时可以单独定位问题；从用户目标看，它是“初始化 port”的第一段。scaffold 输出来自 `port-tools/scaffold/template/` 的 EJS 模板。skill 只依赖模板约定的目录骨架；如果 `.storybook/`、`stories/`、`tests/` 或 `.vuact-port/` 缺失，应回到模板或 scaffold 脚本修复，而不是在 skill 中补一套结构。

2. 同步 upstream 并生成首版组件证据索引：

   ```bash
   pnpm port:upstream sync --port <lib>
   ```

   sync 成功后必须调用 `vuact-upstream-analyzer` skill，分析 `ports/<lib>/.vuact-port/upstream/` 中的原始仓库，生成 `ports/<lib>/.vuact-port/upstream-index.md`。不要尝试运行脚本化 `port:upstream analyze`；组件 demo、测试和文档的对应关系由 AI 语义分析判断。

3. scaffold 后依赖预检：

   ```bash
   pnpm view <source-package> peerDependencies peerDependenciesMeta dependencies --json
   ```

   这一步用于捕获目标库的运行时 peer 边界，避免 codegen、Storybook 或 L2/L3 在缺少样式引擎、日期库、图标运行时等 peer dependency 时才失败。典型例子是 `@mui/material` 依赖 `@emotion/react` 和 `@emotion/styled`；这些依赖应同步写入 port 的 `peerDependencies` 和 `devDependencies`，必要时保留 `peerDependenciesMeta.optional`。

   如果 scaffold 的后置 `pnpm install` 因 frozen lockfile 失败，先检查并补齐新增依赖，再运行：

   ```bash
   pnpm install --no-frozen-lockfile
   ```

   该失败通常表示 workspace lockfile 尚未包含新 port，不应跳过依赖同步后直接 codegen。

4. 运行 codegen：

   ```bash
   pnpm port:codegen -- --port <lib>
   ```

   这一步基于 scaffold 生成的 `.vuact-port/config.json` 读取目标库和约定路径，生成第一版可审阅产物，包括 wrapper、re-export、manifest、case manifest、generated tests 和 generated stories。它是 AI 语义审阅前的“初稿生成”，不要求一次性完全正确；后续修正应回写到 hints、overrides 或 export hints，再通过二次 codegen 固化。

5. 首次 codegen sanity check：

   - 检查 `.vuact-port/meta.json` 中组件数量是否符合目标库预期；React UI 库如果生成 0 个组件，通常表示导出分类失败。
   - 检查 `.vuact-port/export-manifest.json` 的主入口是否退化为单个整包 re-export；如果目标库是组件库，通常需要补 `.vuact-port/export-hints.ts`。
   - 检查 `src/components/**` 是否出现 hooks、工具函数、className 生成器、样式 helper 等非组件 wrapper；若出现，先修 export hints 并删除旧错误产物，再重跑 codegen。
   - 组件判断不能只看 `default as X`：有些库会把 hooks 或工具函数也作为 default export 暴露。应结合 PascalCase 命名、`use[A-Z]` hook 命名、运行时 `typeof`、`.d.ts` 语义和官方文档判断 `r2v` 还是 `reexport`。
   - 对 MUI、Arco、Semi 等大型库，推荐先把主入口组件显式标记为 `r2v`，hooks、工具函数、类名对象、theme 工具和样式 helper 标记为 `reexport` 或 known-diff，deep exports 首轮可按可审计规则标记 `unsupported-temporary`。

6. AI 语义审阅与修正：

   - 读取 `.vuact-port/meta.json` 中的 `needsManualReview`。
   - 读取 `.vuact-port/export-manifest.json`、`.vuact-port/case-manifest.json`、`.vuact-port/review-cases.json` 和 `.vuact-port/known-diffs.json`。
   - 检查 `src/components/**` 的 `r2v` wrapper 是否符合组件语义。
   - 检查组件 wrapper 是否已内联最终 `R2VOptions`；不应在运行时集中 `import hints from '../hints'`。
   - 根据目标库 `.d.ts` 与官方文档主动识别受控组件模式，并补齐或修正 `vuePropsTransformConfig`。
   - `value/onChange` 默认推断为 `modelValue` / `onUpdate:modelValue`。
   - `checked/onChange` 默认推断为 `checked` / `onUpdate:checked`。
   - `open/onOpenChange` 默认推断为 `open` / `onUpdate:open`。
   - `open/onClose`、`visible/onClose` 这类“关闭意图”回调可映射为 `update(false)`，但必须进入 review case，因为它不是完整的受控变更回调。
   - 多参数或复合对象回调不得静默推断为简单 `v-model`，必须标记 `needsManualReview` 或写入 known-diff。
   - 检查 `src/reexports/**`、`src/index.ts`、子路径入口和 `package.json.exports` 是否完整。
   - 如果某个 re-export 会导致根入口加载失败（例如样式 helper 在 Storybook iframe 中触发 `ReferenceError`），不要为了通过 L3 静默删除；应写入 export hints 排除或补 custom re-export 能力，并同步 known-diff 与 README。
   - 必要时更新 `src/hints.ts`、`src/overrides/**` 或 `.vuact-port/export-hints.ts`；`src/hints.ts` 只作为 codegen 覆盖输入。
   - 不把长期修复直接写进 `tests/generated/**`、`stories/generated/**` 或 generated wrapper；这些产物必须由 codegen 复现。
   - 任意 unsupported 或 known-diff 都必须同步 README。

7. 二次 codegen：

   ```bash
   pnpm port:codegen -- --port <lib>
   ```

   AI 审阅修正 hints、overrides、export hints、known-diffs 或 README 后，必须重新运行 codegen，确保 wrapper、re-export、`tests/generated/**`、`stories/generated/**`、visual spec 和 `.vuact-port/*` 元数据与最终输入一致。

8. 生成基线测试矩阵：

   - 基于 `.vuact-port/meta.json`、`.vuact-port/export-manifest.json` 和推断出的组件 spec 生成测试用例。
   - 所有组件都必须进入基线测试矩阵，至少有一个 smoke case。
   - `tests/generated/**` 由 codegen 生成，用于验证 wrapper、model/event/slot/namespace 等可自动推断语义。
   - `tests/component/**` 由 codegen 首次生成 only-if-missing 样板，用于后续人工 / AI 扩写；本 skill 不要求在 port 创建阶段把每个组件补成真实业务断言。
   - 不能安全推断的组件必须进入 `.vuact-port/review-cases.json`，并在 README 或 known-diff 中说明。
   - 如果用户目标是“补齐真实组件测试”“把 it.todo 改成真实断言”，应在本流程完成基线后交给 `vuact-port-tests`。

9. 生成基线 Storybook：

   - 使用 Storybook 作为唯一组件可视化验收入口，不再生成 playground。
   - 所有组件都必须有 generated story，至少一个 smoke story，保证 Storybook 可构建、可打开并能作为 L3 验收入口。
   - codegen 可为安全推断的 model/event/slot/open/checked/value 生成基线交互 story，但这些不等同于真实官方 usage 示例。
   - Storybook stories 与测试矩阵应共用同一份 case manifest，避免基线覆盖逻辑不一致。
   - 生成 `.stories.tsx` 时必须生成真正的 Vue TSX/JSX：`setup: () => () => <Component ...>children</Component>`，而不是把 `.ts` 风格的 `h(Component, ...)` 简单改名为 `.tsx`。如果当前 codegen 模板仍输出 `import { h } from 'vue'` 的 TSX 文件，应记录为 `port-tools/codegen` 改进项并回到模板修复。
   - generated / manual / enhanced stories 都应只消费 port 后的 Vue 组件。禁止为了处理 children、icon、title、extra、render props 或 namespace 子组件而在 story 中直接 `import { createElement } from 'react'`；也禁止直接 `from '<source-package>'` 导入原始 React 组件。确实缺少 `Form.Item`、`Typography.Title`、`Upload.Dragger`、`Splitter.Panel`、`TreeSelect.SHOW_PARENT` 等 namespace / static API 时，应补 port 导出、补 codegen 能力或记录 `needs-codegen-improvement` / known diff，而不是在 story 中绕过 port。
   - 如果 story 需要传递直接 ReactNode prop（例如 `icon`、`title`、`extra`、`action` 或 render prop），优先回到 `src/hints.ts` / codegen 补 `slotsTransformConfig`；只有 ReactNode 位于 `items[]`、`treeData[]`、`options[]` 或 callback 返回值等间接数据结构时，才允许局部使用 `vNodeToElement`，并在审阅记录中说明原因。
   - 如果 generated story 仍只是 `h(Component)` 或缺少真实用户可见状态，应在输出中建议进入 `vuact-port-tests`，由第二阶段基于原组件库官方用法补 `stories/manual/**` 或 `stories/enhanced/**`；新增 manual / enhanced stories 默认使用 `*.stories.tsx`。

10. 运行 L1-L4 质量门禁：

   ```bash
   pnpm -F @vuact/<lib> test
   ```

   当需要在仓库根目录一次性验收当前所有 port 时，运行：

   ```bash
   pnpm test:ports
   ```

   `pnpm test:ports` 是完整 port 验收入口，会通过 `ports/*` workspace 自动发现并串行执行当前所有 port 的包级 `test` 脚本，因此会覆盖 L1、L2、L3 与 L4；它会运行 Storybook build / Playwright，并可能产生 `dist`、`storybook-static`、`playwright-report`、`test-results` 等运行产物。根 `pnpm check` 不包含 `test:ports`，仍保持轻量的格式化、类型检查和非 vuact Vitest 门禁。

   - L1 静态契约层：生成物结构正确，wrapper/re-export/package exports 合法。
   - L2 jsdom 行为层：Vitest 配置必须先完成 Vuact runtime hardening，确保 React 入口、React DOM 入口和需要 transform 的 React UI 依赖族不绕过 alias；随后验证 Vue 使用语义正确，`v-model`、事件、slot、子组件可用。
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

11. 输出结果：

   - 输出 L1-L4 测试结果和覆盖率报告路径。
   - 输出 `.vuact-port/review-cases.json`、`.vuact-port/known-diffs.json` 和 `.vuact-port/coverage-report.md`。
   - 输出 Storybook 构建结果或 `pnpm --dir ports/<lib> storybook` 预览入口。
   - 输出 unsupported、known-diff、review-cases 数量和 README 边界说明位置。
   - 不生成单独的 review summary；测试报告、coverage report 和 Storybook 即为 review 材料。
   - 如果生成后的 stories、`tests/component/**` 或 `tests/component-e2e/**` 仍主要是 smoke / todo / fixme 空壳，应明确建议进入 `vuact-port-tests`，由第二阶段基于原始组件库语义和 Vuact wrapper 补真实 stories、Vitest component tests 与 Playwright component-e2e tests。

12. 任务后 skill 改进复盘：

   - 完成每次 port 接入、复杂测试补齐或 Storybook 验收后，都要总结本次任务暴露出的 skill 可改进点。
   - 复盘应区分“skill 指令缺口”“toolchain/codegen 缺陷”“目标库自身兼容差异”，避免把工具链 bug 误写成长期人工流程。
   - 如果发现可复用的新规则，应建议更新 `skills/vuact-port/SKILL.md`；如果发现是 codegen 可自动化的问题，应优先建议回到 `port-tools/` 实现。

## 组件测试样板与第二阶段交接

每个 port 的测试目录所有权按以下矩阵划分，AI 与人工修改时必须遵守：

| 目录 | 所有权 | 写入策略 | 允许人工 / AI 修改 |
| --- | --- | --- | --- |
| `tests/generated/**` | codegen 完全所有 | 每次 codegen 强制覆盖 | 否 —— 任何调整必须回 `port-tools/codegen` |
| `tests/visual/**` | codegen 完全所有 | 每次 codegen 强制覆盖 | 否 —— 包含 Storybook runtime 契约用例 |
| `tests/component/**` | codegen 首次生成 | only-if-missing，已存在则跳过 | 是 —— 真实组件行为补齐交给 `vuact-port-tests` |
| `tests/component-e2e/**` | codegen 首次生成（当前主要覆盖 overlay） | only-if-missing，已存在则跳过 | 是 —— 全组件真实 e2e 补齐交给 `vuact-port-tests` |

样板生成规则：

- `tests/component/<kebab>.spec.ts` 由 `emitComponentScaffold` 生成，文件顶部含中文“由 codegen 首次生成、后续不覆盖”注释；smoke 默认退化为 `it.todo('能独立挂载')`，并按 case manifest 为 `model` / `event` / `slot` / `namespace` 各类挂出 `it.todo`。namespace 子件归并到主件 spec，避免重复文件。
- `tests/component-e2e/<kebab>.spec.ts` 由 `emitComponentE2eScaffold` 生成，仅当组件被 `needsE2e` 命中（组件名匹配 `Modal/Dialog/Drawer/Tooltip/Popover/Popconfirm/Notification/Message/Alert/Toast`，或存在 `open/visible/show` 等布尔 prop / `OpenChange` 类事件）时才写入；可通过 `src/hints.ts` 中的 `forceE2e` / `skipE2e` 显式覆盖。
- `tests/component-e2e/**` 必须使用 `test.fixme(title, async () => {})` 而不是 `test.todo`（Playwright 没有 `test.todo`），否则 L3 会在运行期报 `test.todo is not a function`。
- vitest 与 Playwright 在样板里都不得断言失败：`it.todo` / `test.fixme` 在报告中分别记为 todo / skipped，AI 在补充断言前样板必须保持绿。

本 skill 只负责生成和校验这些样板的结构合理性，不在 port 创建阶段主动补齐每个组件的真实官方 usage 测试。用户要求真实补齐时，切换到 `vuact-port-tests`，由该 skill 研究原组件库用法和 Vuact wrapper 后再写人工区测试。

AI / 人工补充测试时的硬规则：

- 第二阶段真实测试只允许在 `tests/component/**` 与 `tests/component-e2e/**` 中扩写断言；禁止修改 `tests/generated/**` 与 `tests/visual/**`。
- 人工补充的 stories 和 tests 必须验证 Vue 使用语义：从 port 入口导入 r2v 后的 Vue 组件，通过 Vue props、slots、`ref` / `reactive`、`onUpdate:*` 和 Playwright 用户动作断言结果。不要把 React 原 API、React element、`createElement` 或原始 source package 组件当成验收目标。
- 补 vitest mount 断言时注意 vuact + jsdom + React 函数式组件存在 frozen element 问题（`Cannot add property _$vnode_props, object is not extensible`）；如果某组件确实无法独立挂载，保留 `it.todo` 并在 known-diff 中记录原因，不得将失败用例改成绿色或静默删除。
- 必填 props 必须由人工 / AI 提供合理值后再补 mount 断言；样板会在注释中提示需要补的 props 列表。
- 如果发现样板规则不合理（例如某个 overlay 组件应跳过 e2e、或 smoke 应升级为真实 mount），必须回到 `port-tools/codegen` 修改 `createComponentScaffoldSource` / `createComponentE2eScaffoldSource` / `needsE2e`，再重跑 `pnpm port:codegen`，禁止仅在 port 内打补丁。
- 二次 codegen 不会覆盖已存在的 component / component-e2e 样板；如果需要让 codegen 重新写入新版样板，必须先删除目标文件再跑 codegen。尤其是修复 `port-tools/codegen` 的样板生成规则后，新 port 中由旧规则生成的 `tests/component/**` 或 `tests/component-e2e/**` 仍需手动删除再重建。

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
- L2 失败时，先检查 Vitest runtime hardening：`react/cjs/react.development.js` 出现在栈中通常说明依赖 externalization、CJS 入口或 ESM alias 未处理；确认不再加载真实 React 后，再修 props transform、event、slot、子组件语义；无法安全判断时记录 review case 或 known-diff。
- L3 失败时，优先修 Storybook story、样式引入、theme/locale 配置或浏览器交互；视觉差异必须记录用户影响。
- L3 如果多个 unrelated stories 同时进入 `sb-show-errordisplay`，先检查根入口 re-export 是否在模块加载阶段抛错，再检查单组件 story。根入口错误会污染全部 stories，不能误判为每个组件都坏。
- L3 如果 Playwright 打不开 `tests/component-e2e/**` 中的 story URL，检查样板中的 story id 是否与 Storybook 生成规则一致；PascalCase 组件不一定等同于 kebab story id。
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
