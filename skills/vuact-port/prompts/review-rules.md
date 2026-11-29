# vuact-port AI 审阅规则

## scaffold 模板

- 新建 port 必须由 `pnpm port:scaffold -- --port <lib> --source <source-package>` 生成。
- scaffold 模板来源必须是 `port-tools/scaffold/template/`，不要在 skill 私有目录或脚本中维护第二份模板。
- Storybook、tests、stories 和 `.vuact-port` 骨架由模板统一生成；如果这些目录缺失，优先修模板或 scaffold 脚本。
- 新 port 不得生成 `playground/`。
- `package.json` 的 L1-L4、Storybook、构建和类型检查脚本由模板统一生成；如果脚本缺失，优先修模板。
- Storybook、Vitest、Vue Test Utils、Playwright、EJS 等模板依赖应使用实现时确认的最新版本。
- Storybook 配置必须由模板统一维护：`.storybook/main.ts` 须把 `react`、`react-dom`、`react/jsx-runtime`、`react/jsx-dev-runtime`、`react-dom/client`、`react-dom/server`、`react-dom/test-utils` alias 到 `vuact` / `vuact-dom`，并通过 `optimizeDeps.exclude: ['react', 'react-dom']` 阻止预构建；`.storybook/preview.ts` 须在最顶部按顺序导入 `vuact/setup-scheduler`、`vuact/setup-renderer`、`vuact-dom/register-dom-components`；默认不引入 `@storybook/addon-docs`。port 与目标状态不一致时，优先回模板或 codegen 修正。

## needsManualReview

- 打开 `.vuact-port/meta.json`，逐项检查 `needsManualReview`。
- 打开 `.vuact-port/export-manifest.json`，确认官方公开导出面、来源和 unsupported 分类完整。
- 打开 `.vuact-port/case-manifest.json`，确认每个组件至少有 smoke case，交互组件有 model/event/slot/namespace case。
- 对 `mixed` 入口，确认组件 wrapper 与 re-export 是否都已生成。
- 对 `unsupported-*` 入口，确认 `reason`、`unsupported.kind`、`unsupported.since` 已填写。
- 对 `unsupported-temporary`，必须有 `issue` 或 TODO 引用。
- 打开 `.vuact-port/review-cases.json`，确认每个不安全推断项都有组件名、原因、用户影响和后续处理建议。
- 打开 `.vuact-port/known-diffs.json`，确认每个差异都有 kind、scope、reason 和用户影响。

## 组件 wrapper

- 组件导出必须通过 `r2v` 包装。
- 每个组件文件应内联最终 `R2VOptions`，不要在运行时集中读取 `src/hints.ts`。
- 没有特殊配置的组件应使用最小形式 `r2v(ReactComponent)`。
- `vuePropsTransformConfig` 的 key 必须是 Vue 侧 prop，value 必须是 React 侧 prop。
- `transform` 只做 `vuePropValue => reactPropValue`，不要混入副作用。
- 无法由 hints 表达的组件逻辑写入 `src/overrides/**`。

## 自动推断

- AI 审阅必须检查目标库 `.d.ts` 中的组件 props，不能只接受空配置。
- `value` + `onChange` 默认推断为 `modelValue` + `onUpdate:modelValue`。
- `checked` + `onChange` 默认推断为 `checked` + `onUpdate:checked`。
- `open` + `onOpenChange` 默认推断为 `open` + `onUpdate:open`。
- `visible` + `onVisibleChange` 默认推断为 `visible` + `onUpdate:visible`。
- `activeKey` + `onChange` 默认推断为 `activeKey` + `onUpdate:activeKey`。
- `current` + `onChange` 默认推断为 `current` + `onUpdate:current`。
- 如果回调返回复合对象或多个语义参数，必须标记 `needsManualReview`，不要静默生成简单 `v-model`。

## hints

- `src/hints.ts` 只描述组件桥接覆盖规则，是 codegen 输入，不是运行时配置源。
- `src/hints.ts` 的优先级高于自动推断，但未覆盖字段必须保留自动推断结果。
- `.vuact-port/export-hints.ts` 只描述导出面扫描修正。
- 不要在 `src/hints.ts` 中处理 package exports、unsupported 或导出路径。
- AI 审阅修正组件语义、overrides、export hints 或 known-diffs 后，必须再次运行 `port:codegen`。
- 不要把长期修复只写进 `src/components/**` generated wrapper、`tests/generated/**` 或 `stories/generated/**`。

## 测试矩阵

- 所有组件都必须出现在生成测试矩阵中，不能只覆盖典型组件。
- 测试用例使用 `Vitest + jsdom + @vue/test-utils` 作为 L2 行为测试基础。
- 每个组件至少有一个 smoke case：导入组件、mount 组件、不抛错。
- 有 `vuePropsTransformConfig` 的组件必须生成行为测试，覆盖 Vue 侧 prop 到 React 侧 prop 的转换。
- 有 `onUpdate:*` 映射的组件必须测试事件触发和参数透传。
- 有 `slotsTransformConfig` 的组件必须测试 slot 渲染和 scoped slot 参数。
- 有子组件或静态成员的组件必须测试父组件命名空间和单独导出是否指向同一实例。
- 无法安全生成行为测试的组件必须写入 `.vuact-port/review-cases.json`，不要静默跳过。

## 测试目录所有权

port 测试目录的所有权与写入策略如下，AI 审阅必须按此判断变更是否合规：

- `tests/generated/**`：codegen 完全所有，每次 codegen 强制覆盖；任何修改必须回 `port-tools/codegen`，禁止在 port 内补丁。
- `tests/visual/**`：codegen 完全所有，包含 Storybook runtime 契约用例（`storybook-vuact-runtime.spec.ts`）；规则不合理时回 codegen 修复。
- `tests/component/**`：codegen 通过 `emitComponentScaffold` 首次生成（only-if-missing），属于人工 / AI 可写区；AI 在补 vitest 行为时只能在此目录扩写，不得修改 `tests/generated/**`。
- `tests/component-e2e/**`：仅当组件被 `needsE2e` 命中（overlay 名 / 布尔 prop / `OpenChange` 类事件，或 `forceE2e` hint 命中且未被 `skipE2e` 覆盖）时由 codegen 首次生成（only-if-missing）；样板使用 `test.fixme(title, async () => {})`，禁止使用 `test.todo`。

样板规则审阅要点：

- 如果 AI / 人工把样板规则的修复直接写进 `ports/<lib>/tests/component/**` 或 `tests/component-e2e/**`（例如改 smoke 模板、改 needsE2e 判定、改 fixme 文案），必须打回，要求回 `port-tools/codegen` 修改后重跑 codegen。
- 如果二次 codegen 后已存在的 component / component-e2e 样板未更新，提醒人工先删除目标文件再跑 codegen，确保 only-if-missing 不会拦截想要的新版本。
- 如果发现 component 样板中存在 `it('能独立挂载', ...)` 这类已落地的断言，AI 审阅不得擅自降级回 `it.todo`；只在确认 mount 失败且短期无法修复时降级，并同步写入 `known-diffs.json`。
- 对必填 props 组件，确认样板注释中已列出待补字段；如果组件实际无法独立挂载（例如需要 Provider / Portal），保留 `it.todo` 并在 README / known-diff 中说明。

## Storybook

- Storybook 是组件可视化验收的唯一入口，不生成 playground。
- 所有组件都必须有 story，至少一个 smoke story。
- 可自动推断语义的组件必须有交互 story，例如 `v-model`、checked、open、slot、event。
- 复杂组件可以生成 manual story 占位，但 story 中必须标明 `needsManualReview` 原因。
- `.stories.tsx` 必须是真 Vue TSX/JSX 写法：使用 port 后的 Vue 组件、Vue props / slots / reactivity 和 JSX children，例如 `<Badge count={1}><Avatar>AB</Avatar></Badge>`；不要只是把 `.ts` 文件改名为 `.tsx` 但继续输出 `h(Component, ...)`。
- stories 必须消费 `@vuact/<lib>` / `ports/<lib>/src` 暴露的 port 组件。人工 stories 中禁止 `import { createElement } from 'react'` 或直接 `from '<source-package>'` 导入原始 React 组件；发现这类绕过 port 的写法时应打回，要求补 wrapper / namespace 导出 / codegen 能力或记录 known diff。
- 对 `Form.Item`、`Typography.Title`、`Upload.Dragger`、`Splitter.Panel`、`TreeSelect.SHOW_PARENT` 等 namespace 或 static API，不要在 story 中通过原始 source package 临时取值；应回到 export hints、codegen 或 port API 设计中解决，确保 Storybook 验收的是 Vuact port 能力。
- stories 与测试矩阵应共用同一份 case manifest，避免测试覆盖和可视化覆盖不一致。
- Storybook 必须能 build；浏览器交互或视觉差异必须进入 known-diff，不能只写在备注里。
- `.storybook/main.ts` 必须保留 React→Vuact alias 与 `optimizeDeps.exclude`；`.storybook/preview.ts` 必须保持顶部按顺序初始化 vuact runtime；不允许默认启用 `@storybook/addon-docs`。这些规则违反时优先回模板或 codegen 修复，不在 port 中手工维护补丁。
- codegen 生成的 `tests/visual/storybook-vuact-runtime.spec.ts` 是 Storybook Vuact runtime 防回归门禁：静态检查 `.storybook/main.ts` / `preview.ts` 契约，并通过 Playwright iframe 检查 `performance.getEntriesByType('resource')` 中没有 `node_modules/.pnpm/(react|react-dom)@` 资源。
- overlay 类布尔受控 prop（如 `open`）的 model story 必须使用布尔状态触发组件，避免被字符串 truthy 值打开后遮挡触发器；这一规则由 codegen 实现，AI 审阅只在发现违反时回 `port-tools/codegen` 修复。

## re-export

- hooks、常量、工具函数、类型、命令式 API 优先直通 re-export。
- 不要用 `r2v` 包装 hooks 或普通函数。
- 命令式 API 可以集中到 `src/imperative.ts`，并由入口文件暴露。

## README

- README 必须写明目标库兼容版本。
- README 必须写明 unsupported 项。
- README 必须写明 known-diff 项。
- README 必须说明样式资源如何引入。
- README 必须能追溯 `review-cases`、temporary 阻塞项和 by-design 差异的用户影响。

## 固定输出

- 工作流完成时必须汇总 L1-L4 执行结果。
- 工作流完成时必须输出 `.vuact-port/review-cases.json`、`.vuact-port/known-diffs.json` 和 `.vuact-port/coverage-report.md`。
- 工作流完成时必须输出 Storybook build 结果或 `pnpm --dir ports/<lib> storybook` 预览入口。
- 工作流完成时必须说明 README 兼容性边界章节是否已同步。
- 不生成单独 review summary；以测试结果、coverage report、Storybook 和 README 作为 review 材料。

## 质量门禁

- L1 静态契约层检查文件结构、wrapper、re-export、package exports、内联 `R2VOptions`，失败必须修复。
- L2 jsdom 行为层检查 Vue 使用语义，失败必须修复或记录 known-diff。
- L3 Storybook/浏览器视觉层检查 stories、Storybook build、Playwright 视觉/交互，失败必须修复或记录 known-diff。
- L4 发布完整性层检查官方公开导出面、coverage、unsupported、known-diff、README、package exports，失败必须修复。
- 根 `pnpm test:ports` 是当前所有 port 的完整 L1-L4 验收入口；新增 port 只要位于 `ports/*` workspace 且提供包级 `test` 脚本，就会被自动纳入完整验收。
- 根 `pnpm check` 不包含 `test:ports`，审阅时不得把 `check` 通过误判为完整 port L1-L4 已通过。
- `test:ports` 会运行 L3 Storybook / Playwright，审阅收尾时必须确认 `dist`、`storybook-static`、`playwright-report`、`test-results` 等运行产物未被提交。
- L1/L4 失败时优先回到 `src/hints.ts`、`src/overrides/**`、`.vuact-port/export-hints.ts`、ExportManifest、package exports、README 和 coverage report 修复。
- L2/L3 失败时优先回到 case manifest、组件 hints、events/model/slots 配置、Storybook story、样式/theme/locale 和 known-diffs 修复。
- Beta 模式可以暂存 temporary 项作为 review 阻塞材料。
- GA 模式不允许遗留 `unsupported-temporary` 或 `known-diff-temporary`。
- 不允许为了通过测试而静默删除官方公开导出。
- 不允许为了通过测试而把组件排除在测试矩阵或 Storybook 外。
- 不生成单独 review summary；以测试结果、coverage report、Storybook 作为 review 材料。
