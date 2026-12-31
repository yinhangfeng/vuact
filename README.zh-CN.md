中文 | [English](README.md)

[![npm version](https://img.shields.io/npm/v/vuact.svg)](https://www.npmjs.com/package/vuact)

## 什么是 Vuact
Vuact = Vue + React 是一个在 Vue3 环境下模拟 React 运行时的兼容层，能够让开发者在 Vue 项目中调用 React 组件生态，也可将其视为一个高度兼容 React 的类 React 库。

## 架构

![Vuact 架构：Vue 组件不经过 Vuact，直接由 Vue 3 运行时渲染。React 组件与 React 生态库经过 React 兼容 API 层（vuact、vuact-dom）进入 Vuact 模拟层，每个 React 组件被 r2v 包装成 Vue 组件，产出的 VNode 树交给同一个 Vue 3 运行时渲染；@vuact/antd、@vuact/mui 等 Ports 包则是 r2v 预包装好的 React UI 库，Vue 项目直接引入使用](docs/assets/vuact-architecture.zh-CN.svg)

Vue 组件保持原生：直接由 Vue 3 运行时渲染，不经过 Vuact。React 代码则走 Vuact：`vuact` / `vuact-dom` 替换 `react` / `react-dom`，`r2v` 把每个 React 组件包成 Vue 组件，React 元素变成同一棵 VNode 树里的 Vue VNode，React hooks 跑在 Vue 的响应式系统上——最终由同一个 Vue 3 运行时渲染，不需要安装 React。`v2r` 让 Vue 组件可以放进 React 代码里使用。`@vuact/antd` / `@vuact/mui` 则是 `r2v` 预包装好的 React UI 库，让 Vue 项目能像使用原生组件一样无缝使用流行的 React 库。

## 使用场景
- 在 Vue 应用中使用 React 组件
- 从 React 迁移到 Vue（[迁移指南](docs/migrate-react-to-vue.md)）或者从 Vue 迁移到 React
- 在一个应用中同时使用 Vue 和 React
- 使用类 React 方式开发技术栈无关的组件库

## 功能特性
- 轻量级，Vue 项目使用 React 组件时不需要引入 React
- 兼容 React 16–19
- Vue React 组件互相调用，随意嵌套
- 扩展 Vue React，Vuact 相当于 Vue 和 React 的并集，可在 React 组件中直接使用 Vue 的 reactive 特性
- 已使用部分 React 上游测试用例验证，兼容范围仍在持续扩展

## Hello World
React 组件 `Select.tsx`:

```tsx
export default function Select(props: {
  options: { label: string; value: string }[];
  value?: string;
  onChange?: (v: string) => void;
  prefix?: any;
  renderOption?: (o: { label: string; value: string }) => any;
}) {
  return (
    <div>
      {props.prefix}
      <select
        value={props.value}
        onChange={(e) => props.onChange?.((e.target as any).value)}
      >
        {props.options.map((o) => (
          <option key={o.value} value={o.value}>
            {props.renderOption?.(o) ?? o.label}
          </option>
        ))}
      </select>
    </div>
  );
}
```

Vue 调用 React 组件（`example.vue`）:

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { r2v } from 'vuact';
import Select from './Select';

const VSelect = r2v(Select, {
  slotsTransformConfig: { prefix: { elementProp: true }, renderOption: {} },
});
const value = ref('low');
const options = [
  { label: 'Low', value: 'low' },
  { label: 'High', value: 'high' },
];
</script>

<template>
  <VSelect :options="options" :value="value" @change="value = $event">
    <template #prefix><span>Priority</span></template>
    <template #renderOption="o">{{ o.label }} ({{ o.value }})</template>
  </VSelect>
</template>
```

## 快速开始

推荐使用 vuact skill
```bash
npx skills add yinhangfeng/vuact
```

### 安装
在 Vue3 项目中执行以下命令安装
```sh
pnpm add vuact vuact-dom
```
`vuact` 和 `vuact-dom` 分别对应 `react` 和 `react-dom`
需要 vue 3.5.13 以上。3.5 线（默认、长期支持）与 3.6 线都在支持范围内。

### 配置

#### Vite
vite.config.js
```js
import { defineConfig, loadEnv } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
  resolve: {
    // 将 react alias 到 vuact
    alias: {
      'react/jsx-runtime': 'vuact/jsx-runtime',
      'react/jsx-dev-runtime': 'vuact/jsx-dev-runtime',
      react: 'vuact',
      'react-dom/client': 'vuact-dom/client',
      'react-dom/server': 'vuact-dom/server',
      'react-dom': 'vuact-dom',
    },
  },
  optimizeDeps: {
    // 设置 alias 之后能让 node_modules 中的模块（比如 react-redux）依赖的 react 改成 vuact，但是 vite 默认会将 node_modules
    // 中的依赖提前构建到 node_modules/.vite/deps 中，导致 alias 的 react(vuact) 1. 不会自动更新 2. 引入多份 vuact 3. cjs 模块引用 vuact esm 报错
    exclude: ['react', 'react-dom'],
  },
});
```

##### 一个项目同时支持 React jsx 与 Vue jsx
vite.config.js
```js
import { defineConfig, loadEnv } from 'vite';
import vue from '@vitejs/plugin-vue';
import vueJsx from '@vitejs/plugin-vue-jsx';

export default defineConfig({
  resolve: {
    alias: {
      'react/jsx-runtime': 'vuact/jsx-runtime',
      'react/jsx-dev-runtime': 'vuact/jsx-dev-runtime',
      react: 'vuact',
      'react-dom/client': 'vuact-dom/client',
      'react-dom/server': 'vuact-dom/server',
      'react-dom': 'vuact-dom',
    },
  },
  plugins: [
    (() => {
      // 将 .react.jsx .react.tsx 文件认为是 react jsx，从 vueJsx 插件排除由 esbuild 直接处理
      const reactJsxReg = [
        /^.+\.react\.(j|t)sx$/,
      ];
      const vueJsxPlugin = vueJsx({
        exclude: reactJsxReg,
      });
      const originConfig = vueJsxPlugin.config;
      vueJsxPlugin.config = function (config, env) {
        const result = originConfig(config, env);
        result.esbuild.include = [/\.ts$/, ...reactJsxReg];
        return result;
      };
      return vueJsxPlugin;
    })(),
  ],
  optimizeDeps: {
    exclude: ['react', 'react-dom'],
  },
});
```

tsconfig.json
```json
{
  // ...
  "compilerOptions": {
    "jsx": "react-jsx",
    "jsxImportSource": "react",
    // ...
  }
}
```
这里的 jsx 配置针对的是 esbuild 处理的 jsx，不会影响 vueJsx 插件

#### pnpm overrides 方式
不依赖构建工具，使用 pnpm overrides 直接将 react react-dom 替换为 vuact vuact-dom

package.json
```json
{
  //...
  "pnpm": {
    "overrides": {
      "react": "npm:vuact@^0.3.0",
      "react-dom": "npm:vuact-dom@^0.3.0"
    }
  }
}
```

## 例子
https://yinhangfeng.github.io/vuact/examples/

Port Storybook：
- Ant Design：https://yinhangfeng.github.io/vuact/antd/
- MUI：https://yinhangfeng.github.io/vuact/mui/

全部站点：https://yinhangfeng.github.io/vuact/

执行下面命令快速在本地运行例子
```bash
git clone https://github.com/yinhangfeng/vuact.git
cd vuact
pnpm i
pnpm examples
```

## 兼容性
- Vuact 目前主要兼容 React 16–19
- Vuact 只发布了 esm 版本而 React 是 cjs 的，可能会碰到 cjs 引用 esm 的问题，请使用现代构建工具
- Vuact 通过 Vue 递归渲染而不是 React Fiber 工作，因此并发渲染、中断/重放以及精确的 commit/effect 时序无法完全一致，可能影响 `useInsertionEffect`、`getSnapshotBeforeUpdate`、Suspense、transition 和 `flushSync`
- DOM 事件基于 Vue 和标准浏览器事件语义，并未完整复刻 React SyntheticEvent；事件委托及 `input`/`change` 等合成行为可能存在差异
- React 针对表单控件、hydration/流式 SSR、legacy context/string ref 及部分开发期警告的测试覆盖仍不完整，相关行为可能存在差异
- 不支持 React19 RSC
- 自定义 reconciler、persistent renderer、Fiber Profiler 和 DevTools Fiber 集成等 React 内部能力不属于 Vuact 的兼容目标
- 已验证范围及剩余差异见 [React 18 上游测试兼容性报告](docs/react-18-upstream-test-report.md) 与 [React 19 上游测试兼容性报告](docs/react-19-upstream-test-report.md)（跟踪 React 19.3.1）。代码级差异可搜索 `TODO vuact0` 至 `TODO vuact3`，其中 `vuact0` 影响最大

## 高级配置

### 配置 scheduler

在入口文件中所有代码执行之前执行 setupScheduler，会通过 hack 方式获取 vue 内部的 flushJobs 函数，以 实现模拟 ReactDOM.flushSync 等功能
```ts
import 'vuact/setup-scheduler';
```

### 扩展 vue renderer
用于支持 input change 事件等

- 使用 @vuact/runtime-dom 替换 @vue/runtime-dom 以实现将 rendererOptions 导出
package.json
```json
{
  //...
  "pnpm": {
    "overrides": {
      "@vue/runtime-dom": "npm:@vuact/runtime-dom@3.5.48-vuact.0"
    }
  }
}
```
`3.5.48-vuact.0` 是当前 `latest`，对应 Vue 3.5.48。另有 `beta` 线（当前 `3.6.0-rc.21-vuact.0`，具体版本以 `beta` dist-tag 为准）对应 Vue 3.6 RC，仅应与 Vue 3.6 预发布版搭配使用。

- 在入口文件中所有代码执行之前执行 setupRenderer，内部会对 rendererOptions 进行扩展
```ts
import 'vuact/setup-renderer';
```

## 开发

```sh
pnpm i
pnpm check
pnpm test
```

`pnpm check` 是发布门禁：oxfmt + 根 typecheck + port typecheck + peer 范围断言 + tools 单测 + port L2。`pnpm test` 跑全量，含 Playwright L3，耗时十几分钟。

Vue 版本线：`next` 跟当前最新稳定版；其它线（`3.5.13` 这个 peer 下限、3.6 预览）放在 `ci/vue-*` 分支上，由 `.github/workflows/vue-lines.yml` 每次从 `next` 重新生成并 force push，然后在分支上跑 `check` 与上游套件。本地可用 `pnpm vue:use 3.6` 切换安装、`pnpm vue:run 3.6` 在一条线上跑完上游套件并自动恢复、`pnpm vue:publish 3.6 --branch ci/vue-3.6` 手动重建版本分支（与 workflow 调的是同一个脚本）、`pnpm vue:lines` 查看版本线。为什么在安装层切换而不是同装两份做 alias，见 [docs/vue-reactivity-internals.md](docs/vue-reactivity-internals.md)。

**发布门禁只有 `pnpm check` 加上构建目标包 —— L3 不进发布链路。**

单包命令：

```sh
pnpm --filter vuact test
pnpm --filter @vuact/antd test:l2
```

目录说明：

- `packages/` —— 运行时（`vuact`、`vuact-dom`）
- `ports/` —— 适配包（`ports/antd`、`ports/mui`）
- `port-tools/` —— codegen、scaffold 与 port 测试工具
- `examples/` —— 可运行的例子
- `docs/` —— 设计文档与上游测试报告

## 性能
整体性能在多数交互/渲染场景下接近 React，但由于跨框架适配层的开销，在极端 diff/大表场景略低于 React，内存占用仍有优化空间。可参考 JS Framework Benchmark 的对比结果：

- 在线结果（Chrome 146）：https://krausest.github.io/js-framework-benchmark/2026/chrome146.html
<img src="docs/benchmark.png" alt="benchmark" width="300" />


## 文档索引

- [从 React 迁移到 Vue](docs/migrate-react-to-vue.md) —— 分阶段迁移路径：先让存量 React 应用跑在 Vue 运行时上，再用 Vue 写新功能，最后下掉 React。
- [docs/vuact-port.md](docs/vuact-port.md) —— 适配包方案全貌：codegen schema 与导出面规则、四层测试体系、产物与打包契约、发布流水线。
- [React 18 上游测试兼容性报告](docs/react-18-upstream-test-report.md) —— 对 React 18 测试套件的通过情况，以及尚未执行的上游用例。
- [React 19 上游测试兼容性报告](docs/react-19-upstream-test-report.md) —— 同上，针对 React 19（跟踪上游 v19.3.1）。
- [水合 mismatch 诊断](docs/hydration-diagnostics.md) —— 为什么生产默认关闭 mismatch 报告、开启它的四级开关，以及关闭时仍能看到什么。
- [Vue 响应式内部契约](docs/vue-reactivity-internals.md) —— vuact 依赖了哪些 Vue 私有 API、3.5 与 3.6 的 effect 调度差异，以及升级 Vue 时的检查清单。
- [docs/benchmark.png](docs/benchmark.png) —— 性能章节引用的 JS Framework Benchmark 截图。

## Ports（适配包）

Port 包把上游 React UI 库适配成 vuact 包，整个组件集可以直接在 Vue 里使用，不需要引入 React 运行时。

```sh
pnpm add @vuact/antd@alpha antd
pnpm add @vuact/mui@alpha @mui/material @emotion/react @emotion/styled
```

- `@vuact/antd` 的 peer 为 `antd@^6.7.0`；`@vuact/mui` 的 peer 为 `@mui/material@^9.6.0`、`@emotion/react@^11.5.0`、`@emotion/styled@^11.3.0`。
- 两者的共同 peer 为 `vuact@^0.3.0-alpha.0`、`vuact-dom@^0.3.0-alpha.0`、`vue@^3.5`。
- **只有 alpha 通道可用。** `alpha` 是唯一可用的 dist-tag，必须显式写 `@alpha`；`latest` 仍指向占位 mock，且公开 API 会在 alpha 版本之间变化。

文档站：[Ant Design 适配包](https://yinhangfeng.github.io/vuact/antd/) · [MUI 适配包](https://yinhangfeng.github.io/vuact/mui/)

## 参考借鉴
- 部分设计思路来自 [Veaury](https://github.com/gloriasoft/veaury)
- hooks 部分实现最初参考自 [Preact](https://github.com/preactjs/preact)
- 测试用例是从 React 借来的

## TODO
- @vuact/runtime-dom 方案不是很好，希望 vue 能官方[导出 rendererOptions](https://github.com/vuejs/rfcs/discussions/767)
