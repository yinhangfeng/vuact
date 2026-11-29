# Benchmark 与 profiling 使用说明

## 目标

`playground/bench.html` 是 Vuact 用于对比 React baseline 的本地性能实验入口。当前阶段只提供可重复运行的页面 harness 和 Node runner，不向 `packages/vuact` 或 `packages/vuact-dom` 注入运行时性能探针。

## 准备 benchmark clone

`playground/src/js-framework-benchmark` 需要是 JS Framework Benchmark 的本地 clone：

```bash
git clone https://github.com/krausest/js-framework-benchmark.git playground/src/js-framework-benchmark
```

该目录视为外部只读输入。新增操作、结果采集和报告逻辑都位于 `playground/src/bench-harness/` 与 `playground/scripts/`，不要直接修改 clone 下的 framework 源码。

## 启动 React 与 Vuact 页面

React baseline：

```bash
pnpm --filter playground playground:dev -- --host 127.0.0.1 --port 8008
```

Vuact alias：

```bash
ALIAS_REACT=true pnpm --filter playground playground:dev -- --host 127.0.0.1 --port 8009
```

`ALIAS_REACT=true` 会通过 `playground/vite.config.ts` 将 `react`、`react-dom`、`react-dom/client` 等入口 alias 到 Vuact 实现。
React 与 Vuact dev server 使用独立 Vite cache，避免不同 alias 配置污染依赖预构建结果。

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

连接已有 React 与 Vuact 页面并生成 JSON/Markdown：

```bash
pnpm --filter playground bench:compare -- \
  --react "http://127.0.0.1:8008/bench.html" \
  --vuact "http://127.0.0.1:8009/bench.html" \
  --framework keyed/react-hooks-use-transition \
  --ops run,select,clear \
  --iterations 3 \
  --warmup 1 \
  --json ../docs/benchmark-results/latest.json \
  --markdown ../docs/benchmark-results/latest.md
```

开启 Chromium trace：

```bash
pnpm --filter playground bench:compare -- \
  --react "http://127.0.0.1:8008/bench.html" \
  --vuact "http://127.0.0.1:8009/bench.html" \
  --trace ../docs/benchmark-results/traces
```

## 结果字段

- `duration.samples`：每次迭代的耗时，单位为毫秒。
- `duration.mean/median/min/max/p95`：操作耗时聚合值，推荐优先看 `median` 与 `p95`。
- `heap`：页面端采集的 `performance.memory` 差值；不可用时会标记 `unavailable`。
- `runtime.heap`：Node runner 通过 Chromium CDP 采集的运行后 JS heap；不可用时不影响整体报告。
- `comparison.ratio.median`：Vuact median / React median，值越接近 1 越接近 React baseline。
- `errors`：runtime 或单个操作失败时的错误列表；runner 会尽量保留其他可继续执行的结果。
- `environment`：Node、浏览器、平台、架构、git commit 和 URL 信息，用于解释性能波动。

## 已知限制

- 第一阶段不启用 Vuact 内部探针，不统计 `elementToVNode`、`reactToVue` 或 `renderer.patchProp` 的内部耗时。
- 浏览器性能结果会受本机负载、温度、后台任务和 dev server 状态影响，提交报告时应保留环境信息。
- 本 runner 不完全复刻官方 JS Framework Benchmark webdriver 流程，目标是为 Vuact 本地优化提供稳定、轻量的诊断入口。
- 后续如需定位运行时热点，应单独建立 OpenSpec 变更并确保探针默认关闭。
