# Vuact Port 后续任务拆分

> 本文基于 `docs/vuact-port.md`、当前 `port-tools/codegen` / `port-tools/test` 实现，以及已经落地的 `ports/`、EJS scaffold 模板和 `@vuact/ant-design` Beta 骨架整理。
>
> 每个 Task 都按“中等 OpenSpec change”粒度设计：可以独立提案、独立实现、独立验证；不拆成单个函数级 TODO，也不把整条 GA 路径塞进一个 change。

## 1. 当前基线

### 已完成

- `r2v` 已支持通用 `vuePropsTransformConfig`。
- `ports/*` 工作区已接入 workspace。
- `port-tools/scaffold/src/index.js` 已改为使用 `port-tools/scaffold/template/` 的 EJS 模板。
- `port-tools/codegen` MVP 已能生成 `ExportManifest`、组件 wrapper、re-export、入口文件、`package.json.exports` 和 `meta.json`。
- `port-tools/test` 已提供 L1 / L4 / check 基础校验。
- `skills/vuact-port` 已描述终态流程：scaffold、codegen、AI 审阅、全组件测试矩阵、Storybook、L1-L4。
- `ports/ant-design` 已有 Beta 骨架，但不是 GA 级 port。
- P0 `make-codegen-output-correct` 已完成：`src/hints.ts` 仅作为 codegen 覆盖输入，wrapper 内联最终 `R2VOptions`，fixture 覆盖基础类型推断与 `manual-review`。
- P1 `complete-vuact-port-p1-p2` 的导出面对齐主线已落地：`ExportManifest` 支持条件导出、公开通配展开、来源追踪、hinted-only / fallback entry，re-export 支持 `type-only`、`default`、`namespace`、`alias` 与 imperative 聚合。
- P1 的 L4 发布完整性增强已落地：`port-tools/test` 支持 manifest/package exports 一致性、generated artifact hygiene、README/unsupported/known-diff 校验，以及 `beta` / `ga` 模式与 coverage report。
- P2 的最小验收闭环已落地：codegen 会输出 `.vuact-port/case-manifest.json`、`.vuact-port/review-cases.json`、`.vuact-port/story-coverage.json`、`tests/generated/**`、`stories/generated/**` 与 `tests/visual/generated.stories.spec.ts`。
- `ports/fixture-react-ui` 与 `ports/ant-design` 已重新 codegen，并跑通当前基线下的 L2 / L3 / L4 验证。

### 主要缺口

- codegen 仍需继续增强复杂 `.d.ts` 解析能力，包括跨文件 re-export、namespace 子组件和命令式 API。
- generated tests / stories 当前还是最小语义版本，model、event、slot、namespace 多数仍以 smoke/assert 为主，缺少更强的交互与行为断言。
- L3 虽已能批量打开 generated stories，但 `beta` / `ga` 阻塞策略与基于 case manifest 的关键交互执行还未完全纳入统一门禁。
- antd 仍有 `unsupported-temporary` / `known-diff-temporary`，复杂组件的 overrides、样式策略与 README 边界说明还要继续收敛。
- `docs/vuact-port.md`、任务状态和统一检查入口需要持续同步，避免文档、OpenSpec 与真实代码状态再次漂移。

## 2. 推荐实施顺序

```text
P0 让 codegen 产物形态正确（已完成）
│
├─ T01 component spec + hints 合并 + wrapper 内联
├─ T02 d.ts 组件语义推断
└─ T03 L1 静态契约增强

P1 让导出面对齐可信
│
├─ T04 ExportManifest 完整导出扫描
├─ T05 type-only / namespace / default re-export 完整性
└─ T06 L4 发布完整性增强

P2 让 port 可验收
│
├─ T07 case manifest 与全组件测试生成
├─ T08 Storybook stories 生成
└─ T09 L3 Playwright 与 Storybook 验收

P3 让 antd Beta 走向 GA
│
├─ T10 antd 复杂组件语义适配
├─ T11 antd 样式、locale、theme、asset 策略
└─ T12 antd GA 门禁收敛

P4 让生态可持续
│
├─ T13 vuact-port skill 执行闭环
├─ T14 CI 与兼容矩阵
└─ T15 文档站与 DX 产物
```

当前状态：

- P0：已完成
- P1：已完成最小闭环
- P2：已完成最小闭环；后续主要补强交互深度与统一门禁
- P4：T13 已完成 `vuact-port` skill 执行闭环，后续可继续推进 CI 与文档站
- 后续优先级：`P3 > P4`

## 3. Task Backlog

### T01. 完成 ComponentSpec 合并与 wrapper 内联

**建议 change 名称**：`complete-codegen-component-spec-inline`

**目标**：让 `src/hints.ts` 成为真正的 codegen 覆盖输入，并把最终 `R2VOptions` 内联到每个 `src/components/*.ts`。

**范围**：

- 改造 `port-tools/codegen/src/index.js`，保存 `mergeComponentHints()` 结果并传给 wrapper emit。
- 改造 `emit-components.js`，生成 `r2v(ReactComponent)` 或 `r2v(ReactComponent, {...})`。
- 移除生成 wrapper 中的 `import hints from '../hints'`。
- 为对象序列化增加稳定输出，保证 diff 可 review。
- 在 `meta.json` 中记录组件配置来源：`manual`、`inferred`、`none`、`manual-review`。
- 更新 codegen 测试，覆盖无配置、手动 hints、默认导出、命名导出。

**验收**：

- `src/components/*.ts` 不再运行时 import `../hints`。
- 无特殊配置组件生成最小 wrapper。
- 有 hints 的组件生成内联 `vuePropsTransformConfig` / `slotsTransformConfig`。
- L1 能检查并拒绝运行时读取 `src/hints.ts` 的 wrapper。

**不做**：

- 不做 `.d.ts` 自动推断。
- 不做 Storybook / 测试生成。

---

### T02. 增加 `.d.ts` 组件语义推断

**建议 change 名称**：`infer-component-spec-from-types`

**目标**：从目标库类型声明中自动推断组件 `ComponentSpec`，减少人工维护 `src/hints.ts`。

**范围**：

- 引入 TS Compiler API 或 `ts-morph` 读取目标库 `types` / `exports.types` / 入口 `.d.ts`。
- 识别组件导出及其 props 类型。
- 推断首批受控组件模式：
  - `value` + `onChange` → `modelValue` / `onUpdate:modelValue`
  - `checked` + `onChange` → `checked` / `onUpdate:checked`
  - `open` + `onOpenChange` → `open` / `onUpdate:open`
  - `visible` + `onVisibleChange` → `visible` / `onUpdate:visible`
  - `activeKey` + `onChange` → `activeKey` / `onUpdate:activeKey`
  - `current` + `onChange` → `current` / `onUpdate:current`
- 对 ReactNode prop / render prop 生成 slot 候选。
- 对多参数回调、复合对象回调、多个候选模型写入 review case。
- 将推断结果与 `src/hints.ts` 合并，hints 优先但保留未覆盖的 inferred 字段。

**验收**：

- fixture 中至少覆盖 `value/onChange`、`checked/onChange`、`open/onOpenChange`、slot 候选和不安全回调。
- antd 的 `Input`、`Switch`、`Modal` 等明显模式能自动生成 `vuePropsTransformConfig`。
- `Upload`、`Form`、`Table` 等复杂组件不会被静默推断为简单模型。

**不做**：

- 不追求一次性覆盖所有 React 类型边界。
- 不在该 change 内实现完整 antd 复杂组件 overrides。

---

### T03. 增强 L1 静态契约层

**建议 change 名称**：`strengthen-port-l1-contract`

**目标**：让 L1 从“文件存在 + 调用 r2v”升级为“生成物结构契约校验”。

**范围**：

- 校验 wrapper 不得 import `src/hints.ts`。
- 校验 wrapper 必须内联最终 `R2VOptions` 或使用最小 `r2v(ReactComponent)`。
- 校验 `meta.json.components` 与 `src/components/**` 文件一致。
- 校验 component config source 与实际代码一致。
- 校验 `src/overrides/**` 优先级不会被 codegen 覆盖。
- 输出可读的 L1 issue 列表，定位到组件和文件。

**验收**：

- 旧式运行时读取 hints 的 wrapper 会让 L1 失败。
- 缺 wrapper、重复 wrapper、meta 指向不存在文件都会失败。
- fixture 和 ant-design 当前可根据新规则得到明确结果。

**不做**：

- 不做 jsdom mount 行为测试。
- 不做导出完整性扫描，那属于 L4。

---

### T04. 完善 ExportManifest 官方公开导出扫描

**建议 change 名称**：`complete-export-manifest-scan`

**目标**：让 `ExportManifest` 真正覆盖目标库官方公开导出面，而不是只记录 `package.json.exports` key。

**范围**：

- 支持解析 `package.json.exports` 的条件导出：`types`、`import`、`default`、`require`。
- 支持展开官方公开通配导出：`./es/*`、`./lib/*`、`./locale/*` 等。
- 无 `exports` 字段时按 `types`、`module`、`main`、`files`、官方文档 hints 退化扫描。
- 扫描主入口 `.d.ts` 的 value/type/default/namespace 导出符号。
- 将扫描结果与 `.vuact-port/export-hints.ts` 合并。
- 增加 manifest schema version，方便后续升级。

**验收**：

- fixture 能覆盖条件导出、通配导出、asset 和 hinted-only entry。
- antd 主入口符号和公开子路径能进入 manifest 或被明确标记 unsupported。
- 任意 manifest entry 都能追溯来源：`package-exports`、`types`、`docs-hint`、`manual-hint`。

**不做**：

- 不在该 change 内修复所有 antd unsupported。
- 不生成测试和 Storybook。

---

### T05. 完善 re-export 与类型导出生成

**建议 change 名称**：`complete-reexport-and-type-exports`

**目标**：让非组件导出与目标库官方公开导出面一致，包括 type-only、namespace、default、命令式 API。

**范围**：

- 基于 manifest 生成精确 re-export，而不是过度依赖 `export *`。
- 支持 `export type { ... }`、`export * as Namespace`、`export { default as X }`。
- 识别 hooks、常量、工具函数和命令式 API。
- 填充 `src/imperative.ts`，不再写空占位。
- 处理重名导出和 alias。
- 为 type-only 导出增加 fixture 覆盖。

**验收**：

- fixture 覆盖 value/type/default/namespace/alias re-export。
- `src/index.ts` 与子路径入口不丢 type-only 导出。
- antd 常见类型如 props/interface 类型有明确支持或 known-diff 记录。

**不做**：

- 不处理组件 wrapper 语义。
- 不处理 asset 运行时加载策略。

---

### T06. 增强 L4 发布完整性门禁

**建议 change 名称**：`strengthen-port-l4-release-gate`

**目标**：让 L4 成为 GA 发布前可信门禁，覆盖导出面、README、coverage、unsupported、known-diff。

**范围**：

- 校验目标库公开导出面、`ExportManifest`、`package.json.exports`、入口文件、类型导出五方一致。
- 校验 unsupported / known-diff 的结构字段完整。
- 校验 README 包含所有 unsupported / known-diff 项及原因。
- 校验 `unsupported-temporary` / `known-diff-temporary` 在 GA 模式下失败。
- 校验 generated artifact hygiene：不应存在陈旧入口、陈旧 wrapper、被 exports 暴露但无文件的路径。
- 输出 `.vuact-port/coverage-report.md` 的细分覆盖率。

**验收**：

- fixture 能模拟缺导出、缺 README、缺 reason、陈旧文件等失败场景。
- ant-design Beta 能清晰列出 GA 阻塞项。
- L4 支持 `--release beta|ga` 或等价模式。

**不做**：

- 不做 L2/L3 行为和视觉测试。

---

### T07. 生成 case manifest 与全组件 L2 测试矩阵

**建议 change 名称**：`generate-port-test-matrix`

**目标**：基于 manifest + component spec 生成 `.vuact-port/case-manifest.json` 和 `tests/generated/**`。

**范围**：

- 定义 case manifest schema。
- 所有组件生成 smoke case。
- 对有 `vuePropsTransformConfig` 的组件生成 v-model / event 测试。
- 对有 `slotsTransformConfig` 的组件生成 slot / scoped slot 测试。
- 对子组件生成命名空间和单独导出同实例测试。
- 不安全组件写入 `.vuact-port/review-cases.json`。
- 使用 Vitest + jsdom + `@vue/test-utils`。

**验收**：

- 任一组件没有 case manifest entry 时 L2 或 L4 失败。
- fixture 组件能生成 smoke/model/event/slot 测试。
- 不安全组件不会静默跳过，必须进入 review cases。

**不做**：

- 不做 Storybook stories。
- 不做 Playwright 浏览器测试。

---

### T08. 生成全组件 Storybook stories

**建议 change 名称**：`generate-port-storybook-stories`

**目标**：基于同一份 case manifest 生成 `stories/generated/**`，让 Storybook 成为唯一可视化验收入口。

**范围**：

- 为所有组件生成 smoke story。
- 为可推断组件生成交互 story：v-model、checked、open、slot、event。
- 为复杂组件生成 manual story 占位，并标明 review reason。
- stories 与测试矩阵共用 case manifest。
- Storybook 生成物不覆盖 `stories/manual/**`。
- 增加 story coverage 元数据。

**验收**：

- 每个组件至少有一个 story。
- Storybook build 能通过。
- 缺 story 的组件会被 L3/L4 捕获。

**不做**：

- 不做视觉 diff 策略。
- 不接入 Chromatic 等 SaaS。

---

### T09. 建立 L3 Storybook + Playwright 验收

**建议 change 名称**：`add-storybook-playwright-gate`

**目标**：让 L3 能验证 Storybook 可构建、stories 可打开、核心交互可运行。

**范围**：

- 增强 `tests/visual/storybook-visual.spec.ts` 生成或运行策略。
- 打开每个 generated story，检查无渲染错误。
- 对 case manifest 中的交互 case 执行 Playwright 操作。
- 支持截图或基础视觉断言。
- 失败项写入 known-diff 或 test report。
- 与 `package.json` 的 `test:l3` 脚本对齐。

**验收**：

- Storybook build 失败会阻塞 L3。
- 任意 story 打不开会阻塞 L3。
- Beta 可记录 `known-diff-temporary`，GA 不允许遗留。

**不做**：

- 不引入云端视觉服务。
- 不要求每个组件都有复杂视觉 diff。

---

### T10. antd 复杂组件语义适配

**建议 change 名称**：`adapt-antd-complex-components`

**目标**：针对 antd 高复杂度组件建立 `hints`、`overrides`、review cases 和专项测试策略。

**范围**：

- 覆盖 `Form`、`Table`、`Select`、`DatePicker`、`Upload`、`Modal`、`Message`、`Notification`。
- 明确哪些可自动推断，哪些必须 manual-review。
- 为必要组件新增 `src/overrides/**`。
- 补齐子组件和静态成员：`Form.Item`、`Input.Password`、`Table.Column`、`Typography.Text` 等。
- 为命令式 API 制定 re-export 或 wrapper 策略。
- 补充 L2/L3 核心 case。

**验收**：

- 高复杂组件不再以“空配置 r2v”静默通过。
- 所有无法安全支持的行为都有 review case 或 known-diff。
- antd README 同步用户影响和边界。

**不做**：

- 不清零所有 antd temporary 项。
- 不处理通配 deep import 的完整 GA 收敛，那属于 T12。

---

### T11. antd 样式、locale、theme、asset 策略

**建议 change 名称**：`define-antd-assets-and-theme-strategy`

**目标**：让 antd port 的样式、副作用、locale、theme token、CSS-in-JS 使用方式可文档化、可测试、可发布。

**范围**：

- 明确用户如何引入 antd 样式和 reset。
- 处理 `./dist/*`、CSS/Less 等 asset 子路径的支持策略。
- 明确 `sideEffects` 生成规则。
- 验证 `ConfigProvider`、locale、theme token 的基本使用方式。
- 补充 Storybook preview 的样式/主题示例。
- 更新 README troubleshooting。

**验收**：

- asset entry 要么支持，要么明确 unsupported。
- Storybook 中 antd 基础组件样式正常。
- README 给出用户可复制的接入方式。

**不做**：

- 不改 antd 内部 CSS-in-JS。
- 不为用户项目自动注入样式。

---

### T12. antd GA 门禁收敛

**建议 change 名称**：`prepare-antd-port-ga-gate`

**目标**：将 `@vuact/ant-design` 从 Beta 骨架推进到 GA 候选状态。

**范围**：

- 清点所有 `unsupported-temporary`。
- 清点所有 `known-diff-temporary`。
- 对无法清零项降级为 `by-design` 或保留为 GA 阻塞。
- 补齐 README、coverage report、case manifest、review cases。
- 跑通 L1-L4。
- 形成 GA checklist。

**验收**：

- GA 模式 L4 明确通过或明确列出阻塞项。
- 所有 temporary 项都有 issue/TODO 和用户影响。
- antd port 的 package exports 与官方公开导出面对齐。

**不做**：

- 不在该 change 内新增 MUI / Arco / Semi。

---

### T13. 完善 `vuact-port` skill 执行闭环（已完成）

**建议 change 名称**：`complete-vuact-port-skill-workflow`

**目标**：让 skill 不只是规则文档，而能稳定编排 scaffold、依赖、codegen、AI 审阅、测试、Storybook 和门禁反馈。

**范围**：

- 更新 skill 脚本，适配 EJS 模板和新 codegen 参数。
- 增加“AI 审阅后重新 codegen”的二次循环说明。
- 将 review-cases、known-diffs、coverage report 纳入固定输出。
- 删除或替换过时脚本引用。
- 增强 evals，覆盖完整新 port、补测试、补 Storybook、修 L4 等场景。

**验收**：

- skill 文档与真实命令一致。
- 运行 skill 流程不会引用 `playground` 或 `review-summary`。
- evals 能覆盖关键触发场景。

**不做**：

- 不自动创建 MR/PR。
- 不自动发布 npm。

**完成说明**：

- `skills/vuact-port` 已补齐非交互 workflow、二次 codegen、L1-L4 分层修复、固定 review 输出和 eval 覆盖。
- `docs/vuact-port.md` 已同步当前执行闭环，不再把 `playground` 或固定 `review-summary` 作为验收产物。

---

### T14. 建立 ports CI 与兼容矩阵

**建议 change 名称**：`add-ports-ci-and-compat-matrix`

**目标**：让 `ports/*` 的质量门禁能在 CI 中按变更范围执行。

**范围**：

- 检测改动涉及哪些 port。
- PR 改动运行对应 port 的 L1/L4。
- spec/hints/overrides 改动运行 L1/L2/L4。
- 主分支或定时任务运行 L1-L4。
- 增加目标库最近 minor 版本兼容矩阵。
- 输出 coverage report artifacts。

**验收**：

- 改 `ports/ant-design` 只跑必要 port。
- 改 `port-tools/codegen` 或 `port-tools/test` 会触发 fixture + antd 回归。
- CI 能阻止 GA 阻塞项进入发布分支。

**不做**：

- 不设计发布流水线。
- 不接入 npm publish。

---

### T15. 生成文档站与 DX 产物

**建议 change 名称**：`generate-port-docs-and-dx`

**目标**：让适配包面向用户有可阅读文档，而不仅是 Storybook 和 README。

**范围**：

- 基于 manifest / component spec 生成组件文档数据。
- 输出 Props / Events / Slots 表。
- 链接目标库官方文档。
- 生成 getting-started、migration、troubleshooting。
- 记录样式、SSR、optimizeDeps、CJS/ESM、Form/Table ref 等 FAQ。
- 与 Storybook 分工：VitePress 面向文档，Storybook 面向组件验收。

**验收**：

- 至少为 antd 生成文档站骨架。
- 文档包含 unsupported / known-diff。
- 用户能根据文档完成最小接入。

**不做**：

- 不替代 Storybook。
- 不承诺和目标库官方文档完全同步排版。

## 4. 优先创建的 OpenSpec Changes

最初优先创建的三个 change：

1. `complete-codegen-component-spec-inline`
2. `infer-component-spec-from-types`
3. `strengthen-port-l1-contract`

这三个 change 已完成，codegen 的组件产物形态已经与 `docs/vuact-port.md` 的核心设计对齐，并为后续测试矩阵、Storybook 和 antd 深度适配提供了稳定输入。

随后推进的 P1 / P2 change：

1. `complete-export-manifest-scan`
2. `complete-reexport-and-type-exports`
3. `strengthen-port-l4-release-gate`

上述 P1 / P2 已通过 `complete-vuact-port-p1-p2` 的实现进入“最小可验收”状态。当前更值得优先推进的是：

1. `adapt-antd-complex-components`
2. `define-antd-assets-and-theme-strategy`
3. `prepare-antd-port-ga-gate`
4. `complete-vuact-port-skill-workflow`
5. `add-ports-ci-and-compat-matrix`

## 5. 不建议合并成一个大 change 的内容

- 不要把 `.d.ts` 推断、导出扫描、L2 测试生成、Storybook 生成、antd 复杂组件适配放进同一个 change。
- 不要在 antd 复杂组件还没有 review cases 的情况下追求 GA。
- 不要让 `vuact-port` skill 先做复杂自动化，而底层 codegen 仍缺 component spec 和 manifest 能力。
- 不要继续扩大人工 `export-hints.ts` 列表来弥补系统性扫描能力缺失。

## 6. 当前文档一致性提醒

- `docs/vuact-port.md` 已是当前主设计文档。
- 最初的 `docs/vuact-ui.md` 当前不存在，其核心决策已并入 `docs/vuact-port.md`。
- 后续如果恢复或新增总览文档，应以 `docs/vuact-port.md` 和本文为准，避免出现两份 Roadmap。
