# Benchmark 与 profiling 使用说明

## 目标

`playground/bench.html` 是 Vuact 用于对比 React baseline 的本地性能实验入口。默认模式只运行页面 harness 和 Node runner；需要诊断 Vuact 内部慢路径时，可显式开启默认关闭的 profiling marks、Chrome CPU profile 或 Performance trace。

新增的 Node-only framework benchmark 是另一条独立路径：它不启动浏览器、不依赖 DOM/jsdom/Playwright/Vite dev server，而是让 React 18 通过 `react-reconciler`、Vuact 通过 Vue custom renderer 渲染到同一套 plain JavaScript host tree。它适合回答“框架层 runtime / component boundary / element-to-VNode 转换本身有多少开销”，不用于替代浏览器端 benchmark 数字。

## 官方 JS Framework Benchmark 体积分析

根目录命令会下载并校验固定 commit 的官方 `krausest/js-framework-benchmark`，把当前工作区构建出的 `vuact` 和 `vuact-dom` 注入官方 `keyed/vuact-hooks-use-transition` 用例，并与同一上游版本的 React `keyed/react-hooks-use-transition` 比较：

```bash
# 默认只跑官方 size benchmark，并生成 bundle composition 报告
pnpm benchmark:jfb

# 完整运行 CPU、memory、size 和 first-paint
pnpm benchmark:jfb -- --full

# 缩短完整模式的采样数，仅用于 smoke test
pnpm benchmark:jfb -- --full --count 1

# 删除缓存并重新获取同一个固定 commit
pnpm benchmark:jfb -- --refresh

# 自动探测不到浏览器时显式指定
pnpm benchmark:jfb -- --chrome /path/to/chrome
```

缓存、临时 package tarball 和日志位于 `scripts/temp/js-framework-benchmark/`，报告位于 `docs/benchmark-results/js-framework-benchmark/latest/`；两者都被 Git 忽略。缓存 checkout 保持只读，每次执行在一次性副本里修改官方 fixture，成功或失败都会清理该副本和 server。

报告包含：

- `latest.json`：环境、版本、官方结果、本地 raw/gzip/Brotli 体积、模块分组与 Vuact/React 比值。
- `latest.md`：便于评审的摘要和 Top 20 模块。
- `treemap.html`：无需网络资源的 Vuact/React bundle 构成图。
- `raw/`：官方 runner 原始 JSON。

官方 `41_size-uncompressed` 和 `42_size-compressed` 是最终页面传输体积口径；模块级 gzip/Brotli 是把 source map 映射后的代码片段分别压缩得到的归因估算，不能相加替代官方总量。`43_first-paint` 仅作为伴随信息，不是体积优化目标。

`--full` 使用上游默认采样次数，但会对两个框架一致关闭 batching。这是因为当前 Chrome 会在批量 trace 中累计多个 `mousedown`，导致上游 runner 报 `at most one mousedown event is expected`；报告会记录该 compatibility patch。

当前固定上游版本定义在 `scripts/js-framework-benchmark/constants.ts`。不要在运行时自动更新到远端 HEAD；升级上游时应修改完整 commit SHA，并重新执行默认模式和 `--full` 验收。

## 准备 benchmark clone

`playground/src/js-framework-benchmark` 需要是 JS Framework Benchmark 的本地 clone：

```bash
git clone https://github.com/krausest/js-framework-benchmark.git playground/src/js-framework-benchmark
```

该目录视为外部只读输入。新增操作、结果采集和报告逻辑都位于 `playground/src/bench-harness/` 与 `playground/scripts/`，不要直接修改 clone 下的 framework 源码。

## 启动 React、Vuact 与 Vue JSX 页面

React baseline：

```bash
pnpm --filter playground playground:dev -- --host 127.0.0.1 --port 8008
```

Vuact alias：

```bash
ALIAS_REACT=true pnpm --filter playground playground:dev -- --host 127.0.0.1 --port 8009
```

`ALIAS_REACT=true` 会通过 `playground/vite.config.ts` 将 `react`、`react-dom`、`react-dom/client` 等入口 alias 到 Vuact 实现。React 与 Vuact dev server 使用独立 Vite cache，避免不同 alias 配置污染依赖预构建结果。

Vue JSX 基线：

```bash
VUE_JSX_BENCH=true pnpm --filter playground playground:dev -- --host 127.0.0.1 --port 8010
```

`vue-jsx` 复用 JS Framework Benchmark 官方 `keyed/vue-jsx` 实现作为 Vue 基线，只借源码、用本仓 Vite（`@vitejs/plugin-vue-jsx`）编译，仅把挂载点从官方的 `#app` 改到本仓 `bench.html` 的 `#main`。它需要 `VUE_JSX_BENCH=true` 启动独立 dev server：`@vitejs/plugin-vue-jsx` 会全局接管 `.jsx` 的 JSX 编译，和 React 用例（走 vite 默认 jsx）在同一 config 下冲突，因此用环境变量隔离到单独 server（独立 Vite cache），不与 React baseline / Vuact alias server 混用。

## 手动模式

手动模式保留 JS Framework Benchmark 原有按钮和交互：

```text
http://127.0.0.1:8008/bench.html?framework=keyed/react-hooks&mode=manual
```

首批支持的 framework：

- `keyed/react-hooks`
- `keyed/react-classes`
- `keyed/react-hooks-use-transition`
- `keyed/react-redux`
- `keyed/react-redux-hooks`
- `keyed/react-redux-hooks-immutable`
- `keyed/react-mobx`
- `keyed/vue-jsx`（官方 Vue JSX 实现，Vue 基线对照）

## 页面自动模式

页面自动模式通过 URL 参数执行操作并把结果暴露到 `window.__VUACT_BENCH_RESULT__`：

```text
http://127.0.0.1:8008/bench.html?framework=keyed/react-hooks-use-transition&mode=auto&ops=run,select,clear&iterations=3&warmup=1&runtime=react
```

支持的操作：

- `run`：创建 1,000 行，校验行数为 1,000。
- `runLots`：创建 10,000 行，校验行数为 10,000。
- `add`：先创建 1,000 行，再追加 1,000 行，校验行数为 2,000。
- `update`：先创建 1,000 行，再更新每第 10 行，校验首行文本追加 `!!!`。
- `select`：先创建 1,000 行，再选择首行，校验 `danger` 选中 class。
- `swapRows`：先创建 1,000 行，再交换第 2 行和第 999 行，校验 id 互换。
- `delete`：先创建 1,000 行，再删除首行，校验行数为 999 且首行 id 变化。
- `clear`：先创建 1,000 行，再清空，校验行数为 0。

## Node runner 对比

连接已有 React 与 Vuact 页面并生成 JSON/Markdown。普通 baseline 对比默认使用 20 次 measured iterations；开启 profiling、CPU profile 或 trace 时可显式降低到 3 次，避免探针扰动和产物体积过大：

```bash
pnpm --filter playground bench:compare -- \
  --react "http://127.0.0.1:8008/bench.html" \
  --vuact "http://127.0.0.1:8009/bench.html" \
  --framework keyed/react-hooks-use-transition \
  --ops run,select,clear \
  --iterations 20 \
  --warmup 1 \
  --json ../docs/benchmark-results/latest.json \
  --markdown ../docs/benchmark-results/latest.md
```

需要加入 Vue JSX 基线时，先用 `VUE_JSX_BENCH=true` 启动 8010 的独立 server，再传入第三个 URL；React/Vuact 继续使用 `--framework` 指定的 React benchmark，`vue-jsx` runtime 自动加载官方 `keyed/vue-jsx`：

```bash
pnpm --filter playground bench:compare -- \
  --react "http://127.0.0.1:8008/bench.html" \
  --vuact "http://127.0.0.1:8009/bench.html" \
  --vue-jsx "http://127.0.0.1:8010/bench.html" \
  --framework keyed/react-hooks \
  --ops run,select,clear \
  --iterations 3 \
  --warmup 1 \
  --json ../docs/benchmark-results/browser-vue-jsx-smoke.json \
  --markdown ../docs/benchmark-results/browser-vue-jsx-smoke.md
```

三方报告保留 Vuact/React ratio，并额外输出 Vuact/Vue JSX ratio。未传 `--vue-jsx` 时仍保持原来的 React/Vuact 两方输出。

## Node-only framework benchmark

当需要剥离 DOM、layout/paint、浏览器调度和 Playwright/Chrome 进程波动，只比较 React/Vuact 框架层开销时，使用根目录命令。Node-only runner 默认使用 20 次 measured iterations；profiling/CPU profile 示例仍保留 3 次：

```bash
pnpm benchmark:node-framework -- \
  --ops run,add,update,select,delete,clear \
  --iterations 20 \
  --warmup 1 \
  --seed 1 \
  --json docs/benchmark-results/node-framework.json \
  --markdown docs/benchmark-results/node-framework.md
```

开启 Vuact marks：

```bash
pnpm benchmark:node-framework -- \
  --iterations 3 \
  --warmup 1 \
  --profile \
  --json docs/benchmark-results/node-framework-profiled.json \
  --markdown docs/benchmark-results/node-framework-profiled.md
```

按 runtime、operation 和 measured iteration 输出 Node-only CPU profile：

```bash
pnpm benchmark:node-framework -- \
  --ops select,delete,clear \
  --iterations 3 \
  --warmup 1 \
  --seed 1 \
  --cpu-profile docs/benchmark-results/node-cpu-profiles \
  --json docs/benchmark-results/node-framework-cpu-profiled.json \
  --markdown docs/benchmark-results/node-framework-cpu-profiled.md
```

`--cpu-profile <dir>` 使用 Node `inspector` 的 V8 profiler，只包住 measured iteration 的 operation action 执行窗口；initial render、prepare、checks、snapshot、report rendering 和文件写入都不在 profile 内。warmup iteration 不会生成 profile，measured iteration 从 `1` 开始编号。

产物命名为 `<runtime>-<operation>-<iteration>.cpuprofile`，例如：

```text
docs/benchmark-results/node-cpu-profiles/react-select-1.cpuprofile
docs/benchmark-results/node-cpu-profiles/vuact-select-1.cpuprofile
```

`.cpuprofile` 是 Chrome CPU Profile JSON，可在 Chrome DevTools 的 Performance / JavaScript Profiler 相关面板中加载，也可以由 AI 直接读取 `nodes`、`samples` 和 `timeDeltas`。CPU profiling 会扰动 operation duration；判断优化收益时应优先比较未开启 `--cpu-profile` 的 median/p95，再用 profile 文件解释热点来源。

这条 runner 使用 owned mini-benchmark workload，覆盖默认 `run`、`add`、`update`、`select`、`delete`、`clear` 操作。它会直接 dispatch hooks reducer action，不模拟 DOM click，因此事件系统和真实 DOM 行为仍应回到 browser benchmark 与 runtime tests 验证。

输出字段：

- `kind: "node-framework-benchmark"`：明确标识为 Node-only 框架层数据。
- `config`：包含 operations、iterations、warmup、seed 和是否启用 profile，保证可复现。
- `runtimes.react.operations[*].duration` / `runtimes.vuact.operations[*].duration`：每个操作的 samples、mean、median、min、max、p95、`medianAbsoluteDeviation`（MAD）、`relativeMedianAbsoluteDeviation`（MAD / median）和 `outlierCount`。
- Markdown 报告的 `Stability` 区块会列出 React / Vuact 的 MAD、MAD %、离群样本数与 `Stability status`；当局部 benchmark 有收益但整体数据反向、ratio 接近 `1` 或 p95 明显抖动时，应优先用这些稳定性指标判断是否需要 ABAB 复跑或改进采样方法，而不是直接否定局部优化。MAD % 适合跨 operation 对比离散度；`unstable-mad` 表示至少一侧 MAD% 达到阈值，`unstable-outlier` 表示只有离群样本提示，二者都只是诊断提示，不是 CI 门禁。
- `summarizeAbabReports` / `renderAbabMarkdownReport` 可把 A1/B1/A2/B2 四份 Node-only JSON 汇总为 ABAB Markdown，输出 before/after 平均比值和 `improvement` / `neutral` / `regression` / `invalid` 状态，减少手工抄表误差；CLI 可通过 `--abab-before1`、`--abab-after1`、`--abab-before2`、`--abab-after2` 读取四份报告，并用 `--markdown` / `--json` 输出 summary。若四份报告的 operation 不一致或 before 平均值为 0，对应 operation 标记为 `invalid`，避免误报 improvement。
- `hostCounters` / `hostCounterSamples`：同名 host 操作计数，包括 create、insert、remove、patchProp、setText、setElementText、move 等。
- `marks`：仅 Vuact 且 `--profile` 开启时记录，包含 `elementToVNode.*`、`reactToVue.*`、`memo.*`、`event.proxy.*` 等计数。
- `profiles`：仅 `--cpu-profile <dir>` 开启时记录，包含 operation 级 CPU profile artifact metadata：type、runtime、operation、iteration 和 path。
- `comparison[*].ratio.median`：Vuact median / React median。host counters 接近但 ratio 偏高时，优先怀疑 runtime boundary 或转换层；host counters 差异大时，先检查 custom host 行为是否对称。
- `checks` / `errors`：每次 measured iteration 的正确性检查与错误。单个操作失败会被记录，不阻断其他操作。

限制：

- Node-only 结果只隔离框架层开销，不代表 browser DOM 性能、layout、paint、真实事件分发或用户可感知耗时。
- 它不是 CI 性能门禁；建议用于本地诊断和优化方向判断。
- 若需要确认优化是否改善真实页面体验，仍需回到 `playground/bench.html`、Chrome CPU profile 或 Performance trace。

开启 Vuact 内部 profiling marks：

```bash
VUACT_BENCH_PROFILE=true ALIAS_REACT=true pnpm --filter playground playground:dev -- --host 127.0.0.1 --port 8009
```

```bash
pnpm --filter playground bench:compare -- \
  --react "http://127.0.0.1:8008/bench.html" \
  --vuact "http://127.0.0.1:8009/bench.html" \
  --framework keyed/react-hooks \
  --ops run,select,add,clear \
  --iterations 3 \
  --warmup 1 \
  --profile \
  --json ../docs/benchmark-results/profiled.json \
  --markdown ../docs/benchmark-results/profiled.md
```

`VUACT_BENCH_PROFILE=true` 会让 playground 的 `__DEV__` 编译期常量为 true，`--profile` 只会给 Vuact 页面追加 `profile=true`。React baseline 仍保持普通模式，避免 baseline 引入 Vuact 内部探针。普通 benchmark 不应设置 `VUACT_BENCH_PROFILE`，以保持 production-like 数值。

Vuact 包构建通过 `__DEV__: false` 条件编译移除 profiling 分支；profiling hook 由 playground 页面安装在 `globalThis.__VUACT_BENCH_RECORD__`，不作为 `vuact` 公共 API 或生产构建产物输出。

开启 Playwright trace：

```bash
pnpm --filter playground bench:compare -- \
  --react "http://127.0.0.1:8008/bench.html" \
  --vuact "http://127.0.0.1:8009/bench.html" \
  --playwright-trace ../docs/benchmark-results/playwright-traces
```

`--trace` 仍作为 `--playwright-trace` 的兼容别名保留。Playwright trace 适合查看页面快照、控制台和复现过程，不等同于 Chrome Performance 火焰图。

开启 Chrome CPU profile：

```bash
pnpm --filter playground bench:compare -- \
  --react "http://127.0.0.1:8008/bench.html" \
  --vuact "http://127.0.0.1:8009/bench.html" \
  --framework keyed/react-hooks \
  --ops run,select,add,clear \
  --iterations 3 \
  --warmup 1 \
  --cpu-profile ../docs/benchmark-results/cpu-profiles \
  --json ../docs/benchmark-results/cpu-profiled.json \
  --markdown ../docs/benchmark-results/cpu-profiled.md
```

CPU profile 产物按 runtime、operation 和 iteration 命名，例如 `vuact-select-1.cpuprofile`。`.cpuprofile` 是 Chrome CPU Profile JSON，可用 Chrome DevTools 打开，也可由 AI 直接读取 `nodes`、`samples` 和 `timeDeltas` 分析 top self time 与调用栈差异。

开启 Chrome Performance trace：

```bash
pnpm --filter playground bench:compare -- \
  --react "http://127.0.0.1:8008/bench.html" \
  --vuact "http://127.0.0.1:8009/bench.html" \
  --framework keyed/react-hooks \
  --ops run,select,add,clear \
  --iterations 3 \
  --warmup 1 \
  --performance-trace ../docs/benchmark-results/performance-traces \
  --json ../docs/benchmark-results/performance-traced.json \
  --markdown ../docs/benchmark-results/performance-traced.md
```

Performance trace 产物按 runtime、operation 和 iteration 命名，例如 `vuact-select-1.trace.json`。它用于分析主线程时间线、JS 执行、GC、layout 和 paint，可用 Chrome DevTools、Perfetto 或 `chrome://tracing` 读取。

## AI 分析流程

需要从 profile/trace 判断下一步优化方向时，使用 `skills/vuact-benchmark-profiler`。该 skill 会指导 AI：

- 先读取 profiling 关闭时的 `duration.median` / `p95` 和 React/Vuact ratio。
- 再读取 `.cpuprofile`、Performance trace、Vuact marks、heap 和错误信息。
- 如果目标是隔离框架层开销，先补充 Node-only framework benchmark 的 median、host counters 和 Vuact marks，再决定是否进入浏览器 trace。
- 输出 `docs/benchmark-results/<name>-analysis.md` 或变更 notes，包含证据链、候选瓶颈、置信度和下一步建议。

不要把 `.cpuprofile` 摘要器作为默认实现前置条件；AI 可以直接读取原始 JSON，必要时使用不提交的一次性脚本辅助聚合。

## 结果字段

- `duration.samples`：每次迭代的耗时，单位为毫秒。
- `duration.mean/median/min/max/p95`：操作耗时聚合值，推荐优先看 `median` 与 `p95`。
- `heap`：页面端采集的 `performance.memory` 差值；不可用时会标记 `unavailable`。
- `runtime.heap`：Node runner 通过 Chromium CDP 采集的运行后 JS heap；不可用时不影响整体报告。
- `comparison.ratio.median`：Vuact median / React median，值越接近 1 越接近 React baseline。
- `runtime.playwrightTracePath`：Playwright trace zip 路径，仅在 `--playwright-trace` 或兼容别名 `--trace` 开启时存在。
- `runtime.profiles[]`：operation 级 profiling 产物路径，包含 `cpu-profile` 和 `performance-trace`。
- `marks`：Vuact 内部 profiling 计数；仅在 Vuact runtime 且 `--profile` 开启时记录。
- `marks.elementToVNode.*`：React element 到 Vue VNode 转换次数，包含 native、React component、array/iterator 分支。
- `marks.memo.compare.*`：memo compare 调用、skip 命中、ref 变化和 props 变化计数。
- `marks.reactToVue.*`：Vue wrapper 的 `beforeUpdate` 和 render skip 计数，可用于判断 memo Row 是否仍进入 wrapper update。
- `marks.renderer.patchProp.*`、`marks.style.toVue.*`、`marks.event.proxy.*`：DOM patch、style 转换和事件代理路径计数。
- `errors`：runtime 或单个操作失败时的错误列表；runner 会尽量保留其他可继续执行的结果。
- `environment`：Node、浏览器、平台、架构、git commit 和 URL 信息，用于解释性能波动。
- Node-only framework benchmark 也输出同名 `duration`、`comparison`、`marks`、`errors` 和 `environment` 字段；开启 `--cpu-profile` 时会输出 Node V8 `.cpuprofile` 路径，但没有浏览器 heap、Playwright trace 或 Chrome Performance trace 路径。

## 已知限制

- Vuact 内部 profiling marks 默认关闭，开启后只应用于本地诊断，不应作为性能结论本身。
- CPU profile 与 Performance trace 也会扰动 benchmark 数值；判断优化收益时仍应优先使用 profiling 关闭时的 median/p95。
- 浏览器性能结果会受本机负载、温度、后台任务和 dev server 状态影响，提交报告时应保留环境信息。
- 本 runner 不完全复刻官方 JS Framework Benchmark webdriver 流程，目标是为 Vuact 本地优化提供稳定、轻量的诊断入口。
- profiling on/off 结果需要分开记录；判断优化收益时优先查看 profiling 关闭的 median/p95，再用 profiling marks 解释热点来源。
- Node-only framework benchmark 使用自定义 no-DOM host，结论应表述为 framework overhead evidence，不应直接写成 DOM/browser 性能结论。
