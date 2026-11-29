---
name: vuact-port-tests
description: >
  为已经生成的 Vuact port 补齐真实组件验收材料。用户要求“补齐 port stories/tests/e2e”“把空壳 Storybook 或 it.todo 改成真实测试”“完善 MUI/antd/Arco/Semi port 的组件级测试矩阵”“提升 ports/<lib> 的 L2/L3 覆盖”“manual stories/component-e2e 要全组件覆盖或每组件一个文件”“stories 要用真正 Vue TSX 而不是 React createElement/h() 空壳”时必须使用。本 skill 会优先读取 `.vuact-port/upstream-index.md`，必要时调用 `vuact-upstream-analyzer` 分析原始仓库，再对照 Vuact wrapper/hints/case manifest，按每组件独立文件补齐真实 Vue TSX Storybook stories、Vitest component tests 和 Playwright component-e2e tests，并增加必要的组件组合使用用例，维护 review cases、known diffs 与覆盖报告。
---

# vuact-port-tests

## 适用范围

本 skill 是 `vuact-port` 之后的第二阶段质量深化流程。`vuact-port` 负责 scaffold、codegen、导出分类、wrapper、基线 stories/tests、L1-L4 可运行；本 skill 负责把基线空壳变成真实组件验收。

触发场景：

- 用户指出 `stories/generated/**` 只是 `h(Component)` 空壳。
- 用户要求把 `tests/component/**` 的 `it.todo` 改成真实 Vitest 断言。
- 用户要求为每个组件补 `tests/component-e2e/**`。
- 用户要求基于原始组件库官方示例补真实 usage、交互 story、Playwright 操作。
- 用户要求提升某个 `ports/<lib>` 的组件级覆盖，而不是重新创建 port。

## 核心原则

- 先理解组件语义，再写测试。不要凭组件名或空 wrapper 猜测断言。
- 真实 stories/tests/e2e 必须能追溯依据：官方文档、源码类型、示例、已有 hints、case manifest、wrapper 行为或明确的人工推断。
- 不要把 upstream demo 路径、证据索引、说明文字或“场景入口”当作真实 story。必须阅读 demo 源码，理解 props、children、受控状态、事件和组合方式，再把这个用法翻译成 Vuact wrapper 可运行的 story。
- 补真实测试前优先读取 `.vuact-port/upstream-index.md`；如果索引缺失、过期或证据不足，先调用 `vuact-upstream-analyzer` 刷新证据索引。
- `tests/generated/**` 和 `tests/visual/**` 属于 codegen，不能直接改；真实补齐写入人工区。
- `tests/component/**` 与 `tests/component-e2e/**` 是真实断言的主要编辑区，但每组件测试壳子的创建职责属于 `port-tools/codegen`；如果缺少 `<component>.spec.ts`，先重跑或修复 codegen，不要长期手写零散壳子。
- generated stories 不手改；如果需要真实人工 story，优先写入 `stories/manual/**` 或 `stories/enhanced/**`，并确保 Storybook 能发现。
- manual/enhanced stories 和 component-e2e 都应以“组件列表全覆盖”为目标；除组合用例外，默认每个组件一个文件，便于审阅、归属和增量维护。
- manual/enhanced stories 必须体现 Vuact port 的消费方式：React UI 库已经被 `r2v` 包装成 Vue 组件，story 应从 port 入口导入这些 Vue 组件，用 Vue TSX/JSX、Vue `ref` / `reactive` 和 Vue slots 表达用法，而不是回到 React `createElement` 或原始 React 组件树。
- `.stories.tsx` 必须是真 TSX：不要只是把文件扩展名改为 `.tsx` 却继续用 `h(Component, ...)` 写渲染函数。除非是在修复历史文件前的临时阅读状态，新增或重写 story 应使用 JSX 结构。
- 审查 `vNodeToElement` 时不要一刀切禁止或一律允许。直接 ReactNode prop、element prop、render prop 和 default children 应优先通过 wrapper `slotsTransformConfig` 暴露为 Vue slot；`vNodeToElement` 只适合 `items[]`、`treeData[]`、`options[]`、普通 callback 返回值等 r2v 无法通过 slot 名称识别语义的间接字段。
- 组件库真实使用常常来自组合关系，不应只写孤立单组件；对 layout/form/data/overlay/namespace 类组件，要补充能体现协作语义的组合 story 和 e2e。
- 无法确认语义时，不要写“看起来会过”的低价值测试；保留 todo/fixme，并写入 review case、known-diff 或覆盖报告的 blocked 项。
- 如果发现可稳定自动化的规则，回推到 `port-tools/codegen`；不要在 skill 中复制生成器逻辑。

## 输入识别

1. 确认 port 根目录：

   - 用户给出 `ports/<lib>` 时直接使用。
   - 用户只说 `mui`、`antd` 等时，映射到 `ports/<lib>` 并确认目录存在。

2. 读取 port 元数据：

   - `ports/<lib>/.vuact-port/config.json`：确认 source package。
   - `ports/<lib>/.vuact-port/meta.json`：确认组件列表与 wrapper 配置来源。
   - `ports/<lib>/.vuact-port/case-manifest.json`：确认 smoke/model/event/slot/namespace case。
   - `ports/<lib>/.vuact-port/review-cases.json`：确认需要人工审阅的语义。
   - `ports/<lib>/.vuact-port/known-diffs.json`：确认已有兼容差异。
   - `ports/<lib>/.vuact-port/upstream-index.md`：确认上游源码、测试、demo、docs 证据和 upstream revision。
   - `ports/<lib>/src/hints.ts`：确认 Vue 侧 props/events/slots 映射。
   - `ports/<lib>/src/components/**`：确认最终 `r2v` wrapper。

3. 读取当前测试与 stories：

   - `stories/generated/**`：只读，用于了解 codegen baseline。
   - `stories/manual/**`、`stories/enhanced/**`：可写真实 stories。
   - `tests/component/**`：可写真实 Vitest。
   - `tests/component-e2e/**`：可写真实 Playwright。
   - 统计 `stories/manual/**/*.stories.tsx`、`stories/enhanced/**/*.stories.tsx` 和 `tests/component-e2e/**/*.spec.ts` 是否覆盖 `.vuact-port/case-manifest.json` 中的每个组件，并列出缺口；历史 `.stories.ts` 可以读取，但新增默认使用 TSX。

## 上游知识收集

为每个组件或每批组件建立“语义证据”：

1. 上游索引优先：

   - 先读取 `ports/<lib>/.vuact-port/upstream-index.md`，按组件查找 source、tests、demos、docs、interaction model 和 suggested test。
   - 如果索引不存在，或索引记录的 upstream revision 与当前 `.vuact-port/upstream/` 不一致，先调用 `vuact-upstream-analyzer`。
   - 如果某组件在索引中为 `Evidence confidence: low` 或标记证据不足，不要直接猜测测试；先补充上游分析或保留 blocked 记录。

2. 本地优先：

   - 读取 `node_modules/<source-package>/package.json`。
   - 查找对应组件 `.d.ts`、README、examples、demo、stories。
   - 用 `Grep` 搜索组件名、props 名、事件名，例如 `ButtonProps`、`onChange`、`open`。

3. 专用 skill 优先：

   - 如果任务涉及 antd、MUI、Arco、Semi、Radix 等成熟组件库，先检查是否有已安装专用 skill。
   - 如果没有已安装专用 skill，但组件语义复杂，可用 skill 推荐能力查找目标库相关 skill。
   - 专用 skill 的结论仍需落回本仓库证据：wrapper、hints、case manifest 和可运行测试。

4. 官方文档与示例：

   - 对复杂组件主动搜索官方 docs/API/examples。
   - 重点确认必填 props、默认 children、受控/非受控模式、事件参数、portal/overlay 行为、provider/theme/locale 需求。
   - 如果外部文档和本地类型冲突，以当前安装版本的类型声明和运行验证为准。

5. Vuact wrapper 对照：

   - React 原 API 不等于 Vuact 使用 API。必须确认 wrapper 中 `vuePropsTransformConfig`、`slotsTransformConfig`、子组件导出、known diff。
   - Vue 侧测试应使用 wrapper 暴露的 Vue API，例如 `modelValue`、`onUpdate:modelValue`、`checked`、`onUpdate:checked`、`open`、`onUpdate:open`。

## 组件分批策略

不要一次性处理 100+ 组件，也不要在 skill 中维护固定组件名单。每次都从当前 port 的真实组件列表动态生成批次，避免新库、特殊命名或未来新增组件被漏掉。

动态分批步骤：

1. 从 `.vuact-port/case-manifest.json` 读取全部组件，作为覆盖源 of truth。
2. 结合 `.vuact-port/meta.json`、`review-cases.json`、`known-diffs.json` 和 `src/hints.ts` 为每个组件标注特征：
   - 是否已有 model/event/slot/namespace case。
   - 是否有 `open`、`visible`、`checked`、`value`、`activeKey` 等受控语义。
   - 是否命中 review case、known-diff 或 blocked reason。
   - 是否已有独立真实 story、component test、component-e2e。
   - 是否只能通过组合使用体现价值，例如 `Form + Input/Button`、`Layout + Menu`、`Card + Statistic/Progress`、`Table + Tag/Button`、`Space + Button/Tag`。
   - 是否需要 provider、portal、theme、locale、异步资源或浏览器 API。
3. 按特征动态聚类，而不是按固定组件名聚类：
   - `static-display`：只有 smoke/children/slot 展示语义。
   - `form-control`：存在 value/checked/current/activeKey 等模型语义。
   - `overlay-portal`：存在 open/visible/show 或 portal/浮层行为。
   - `composite-namespace`：存在子组件、静态成员或 namespace case。
   - `provider-context`：需要 provider、theme、locale 或上下文。
   - `data-complex`：需要复杂数据源、列配置、上传、日期、树形或异步交互。
   - `blocked-or-review`：存在 review case、known-diff 或无法确认的必填语义。
4. 每个组件必须出现在且只出现在一个当前执行批次；如果组件具备多个特征，按风险优先级选择主批次，并在报告中记录次要特征。
5. 优先处理能快速转成真实断言的批次，再处理复杂和 blocked 批次；每批大小应控制在可审阅范围内。

每批开始前输出目标组件列表、分批依据、组件总数覆盖校验、预计新增/修改文件和验证命令。

## Stories 编写规则

目标：每个组件至少有一个真实可见 story，不只是 `h(Component)`。

Demo 转写流程：

1. 打开 `.vuact-port/upstream-index.md` 找到组件对应 demo 源码路径。
2. 读取 2-4 个代表性 demo 的 `.tsx` 源码，而不是只读索引摘要。
3. 提取每个 demo 的实际用法：props、children、options/dataSource、受控 state、事件回调、portal/provider、子组件组合。
4. 对照 `src/hints.ts` 和 wrapper，转换为 Vue/Vuact story 写法；React state 用 Vue `ref`/`reactive` 表达，React children/render prop 按 wrapper 支持方式表达。
5. story 名称应对应真实用法，例如 `PrimaryAndLoading`、`Sizes`、`ControlledOpen`、`WithDataSource`，而不是 `UpstreamVariants` 这类泛化占位名。
6. 只有在报告中记录来源时才写 demo 路径；不要把路径渲染到 Storybook UI 里作为验收内容。

- 默认写 `stories/manual/<component>.stories.tsx` 或 `stories/enhanced/<component>.stories.tsx`，每个组件一个文件；不要把多个组件长期塞进一个 `static-display.stories.tsx` 这类聚合文件。除非存在明确的 TSX 兼容问题，否则不要新增 `.stories.ts`。
- 组合用例单独写入 `stories/manual/compositions/<scenario>.stories.tsx` 或 `stories/enhanced/compositions/<scenario>.stories.tsx`，文件名按业务场景命名，例如 `form-login.stories.tsx`、`dashboard-card.stories.tsx`。
- 只有临时探索可以使用聚合文件；提交前应拆分到每组件文件或组合场景文件。
- story 必须展示真实用户可见状态：文本、children、选项、列表项、弹层内容或可交互控件。
- 每个新增场景都应体现一个具体 upstream demo 的实际 UI 或交互：例如 Button 的 type/size/loading/block，Table 的 columns/dataSource/row action，Form 的 rules/submit/feedback。禁止只复用同一个 `renderComponent` 再外包一段说明。
- 表单组件要提供受控 story，展示 Vue 侧状态更新。
- overlay 组件要提供打开/关闭 story，避免默认遮挡全部页面。
- layout/data/display 组件要优先展示真实组合语境，而不是孤立空容器，例如 `Row + Col`、`List + Avatar`、`Descriptions.Item`、`Card + Statistic`。
- 需要 provider/theme/locale 的组件，在 story 内局部包装，或使用已有 preview/provider 约定。
- 必填 props 必须显式填写合理值。
- 如果组件只有样式/上下文副作用，story 应说明验收点，例如 DOM class、文本、可见节点或不抛错。
- 发现 `vNodeToElement` 时必须分类：
  - `indirect-data-field`：节点位于 `items[].icon`、`treeData[].title`、`options[].label`、`columns[].render` 等普通对象字段中，可保留并记录原因。
  - `callback-return`：第三方 API 要求回调返回 ReactNode，可保留并用 E2E 验证。
  - `direct-prop-should-be-slot`：直接 prop 本应通过 `slotsTransformConfig` 表达，应优先补 hints/codegen，再把 story 改成 Vue TSX slot。
  - `acceptable-type-bridge`：主要为类型兼容或已验证的运行时限制而桥接，应在质量报告中记录。

## Vitest Component Tests

目标：每个组件至少有一个真实 mount 测试；能安全推断的交互必须有行为断言。

编辑位置：`tests/component/**`。

基础断言：

- 组件能通过 `@vue/test-utils` mount。
- 组件从 port 入口导入，验证 r2v 后的 Vue 组件；不要直接 mount 原始 React source package 组件，也不要用 React `createElement` 构造被测树。
- 渲染出核心文本、role、class、属性或 slot 内容。
- 必填 props、children、slots 使用真实值。

交互断言：

- `modelValue/onUpdate:modelValue`：触发原始事件后断言 Vue 更新事件 payload。
- `checked/onUpdate:checked`：触发 change/click 后断言布尔值。
- `open/onUpdate:open`：触发关闭动作后断言 `false` 或打开状态变化。
- slot：断言 slot 内容在 React 子节点或 render prop 中出现。
- namespace/subcomponent：断言主入口和子组件可用，不只断言 import 成功。

注意：

- Vuact + jsdom 下若遇到 frozen element、portal、layout API 不支持等问题，先判断是否为 runtime 限制；不能把失败断言静默删掉。
- 遇到 `Invalid hook call` 或 `Cannot read properties of null (reading 'useContext'/'useRef')` 时，先检查 `vitest.config.ts` 是否完成 L2 runtime hardening：React/Vuact alias、`optimizeDeps.exclude`、`ssr.noExternal`、以及默认 CJS 入口的 ESM alias 是否覆盖实际失败栈。rc 依赖要按失败栈补 targeted 根入口 alias，例如 `@rc-component/trigger -> @rc-component/trigger/es`、`@rc-component/resize-observer -> @rc-component/resize-observer/es`；不要使用会命中无 `./es` export 包的过宽正则 alias。只有确认不再进入 `react/cjs/react.development.js` 后，才把剩余失败归类为 Vuact runtime 兼容缺口。
- 依赖 `@rc-component/resize-observer`、响应式布局或 overlay 定位的 L2 测试，需要在共享 setup 中提供最小 `ResizeObserver` polyfill；这与已有 `matchMedia` polyfill 一样属于 jsdom 环境补齐，不应被误判为 Vuact runtime 缺口。
- 确认无法稳定 mount 时，保留 `it.todo` 并记录 blocked reason。

## Playwright Component E2E

目标：默认每个组件都有 e2e 文件，但复杂度分层。

编辑位置：`tests/component-e2e/**`。

默认策略：

- 每个组件都应有 `tests/component-e2e/<component>.spec.ts`。
- component-e2e 的覆盖源 of truth 是 `.vuact-port/case-manifest.json` 的组件列表；收尾必须检查每个组件都有对应 e2e 文件或明确 blocked 记录。
- 静态组件 e2e 只需打开对应真实 story，断言核心内容可见且页面未进入 `sb-show-errordisplay`。
- 交互组件 e2e 要执行用户动作：click、fill、keyboard、hover、press Escape、outside click。
- overlay 组件必须断言 portal 内容出现/消失、关闭按钮或遮罩点击行为。
- 表单组件必须断言输入/选择/开关后 UI 状态变化。
- 组合用例应写入 `tests/component-e2e/compositions/<scenario>.spec.ts`，至少覆盖 2-3 个高价值跨组件场景；组合测试不替代每组件 e2e 文件。

如果当前 codegen 只为 overlay 生成 e2e 样板，不要只在 port 内长期接受这一限制；记录为 codegen 改进建议：component-e2e 默认应与 component 一样覆盖全组件。

Story URL：

- 使用 Storybook 实际 id 规则，不手写猜测。
- 如果 PascalCase、缩写或特殊名称导致 id 不确定，优先读取 story 文件或运行 Storybook 后确认。

## 覆盖状态报告

每批完成后维护简短报告，可写入 `ports/<lib>/.vuact-port/component-quality-report.md` 或任务总结：

```markdown
# Component Quality Report

- Port: @vuact/<lib>
- Source: <source-package>
- Batch: <components>

## Summary
- real stories:
- real component tests:
- real component-e2e tests:
- per-component story coverage:
- per-component e2e coverage:
- composition stories/e2e:
- blocked:
- known diffs:

## Evidence
- Component: <Name>
- Source evidence:
- Vuact wrapper:
- Story:
- Component test:
- E2E:
- Status:
```

状态枚举：

- `real-story`
- `real-component-test`
- `real-e2e-test`
- `blocked-upstream-docs`
- `blocked-vuact-runtime`
- `blocked-required-provider`
- `known-diff`
- `needs-codegen-improvement`

## 验证命令

按批优先运行最小验证：

```bash
pnpm --dir ports/<lib> test:l2
pnpm --dir ports/<lib> test:l3
```

必要时运行单测或单个 Playwright 文件；收尾运行：

```bash
pnpm -F @vuact/<lib> test
pnpm check
```

如果 L3 生成 `dist`、`storybook-static`、`playwright-report`、`test-results`，收尾确认这些运行产物未被提交。

## 与 vuact-port 的交接

- `vuact-port` 完成后，如果 stories/tests/e2e 仍为空壳，应建议进入本 skill。
- 本 skill 不重新 scaffold、不重做导出分类，除非真实测试暴露 wrapper/hints 错误。
- 如果真实测试发现 wrapper 映射错误，先修 `src/hints.ts` 或 `src/overrides/**`，再运行 `pnpm port:codegen -- --port <lib>`。
- 如果发现 scaffold/codegen 生成策略不合理，记录为 `needs-codegen-improvement`，并建议修改 `port-tools/`。

## 禁止事项

- 不改 `tests/generated/**` 和 `tests/visual/**`。
- 不把 generated story 当成人工长期维护入口。
- 不用空断言、只检查 import、只检查 wrapper 存在来冒充真实测试。
- 不为了通过测试删除组件、删除 story、删除公开导出或吞掉 known diff。
- 不在不了解原始组件语义时伪造用法。
- 不自动创建 MR/PR，不自动发布 npm 包。
