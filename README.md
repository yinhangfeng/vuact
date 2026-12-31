[中文](README.zh-CN.md) | English

[![npm version](https://img.shields.io/npm/v/vuact.svg)](https://www.npmjs.com/package/vuact)

## What is Vuact
Vuact = Vue + React. It is a compatibility layer that simulates the React runtime in a Vue 3 environment. It lets you use the React component ecosystem in Vue projects, and can also be seen as a highly React-compatible “React-like” library.

## Architecture

![Vuact architecture: Vue components go straight to the Vue 3 runtime without passing through Vuact. React components and React ecosystem libraries go through the React-compatible API surface (vuact, vuact-dom) into the Vuact simulation layer, where r2v wraps each React component as a Vue component; the resulting VNode tree is rendered by the same Vue 3 runtime. The @vuact/antd and @vuact/mui ports are r2v-wrapped React UI libraries that Vue projects import directly](docs/assets/vuact-architecture.svg)

Vue components stay native — they render directly on the Vue 3 runtime. React code runs through Vuact instead: `vuact` / `vuact-dom` replace `react` / `react-dom`, `r2v` wraps each React component as a Vue component, React elements become Vue VNodes in the same tree, and React hooks run on Vue's reactivity — so everything renders through the same Vue 3 runtime without installing React. `v2r` lets Vue components be used inside React code. The `@vuact/antd` / `@vuact/mui` ports are `r2v`-wrapped React UI libraries that let a Vue project use popular React libraries seamlessly as native components.

## Use Cases
- Use React components in Vue apps
- Migrate from React to Vue ([guide](docs/migrate-react-to-vue.md)), or from Vue to React
- Use Vue and React in the same app
- Build a stack-agnostic component library in a React-like style

## Features
- Lightweight: when using React components in Vue projects, you don’t need to install React
- Compatible with React 16–19
- Vue and React components can call each other and nest freely
- Extends both Vue and React: Vuact is like the union of Vue and React, so you can use Vue reactivity directly inside React components
- Tested against selected upstream React test cases; compatibility is still being expanded

## Hello World
React component `Select.tsx`:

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

Use the React component from Vue (`example.vue`):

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

## Quick Start

Recommended: use vuact skill
```bash
npx skills add yinhangfeng/vuact
```

### Install
Run the following command in a Vue 3 project:
```sh
pnpm add vuact vuact-dom
```
`vuact` and `vuact-dom` correspond to `react` and `react-dom`.

You need Vue 3.5.13 or later. Both the 3.5 line (the default, long-term support) and the 3.6 line are supported.

### Configuration

#### Vite
vite.config.js
```js
import { defineConfig, loadEnv } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
  resolve: {
    // Alias react to vuact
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
    // With aliases set, Vite can rewrite react imports inside node_modules (e.g. react-redux) to vuact.
    // However, Vite pre-bundles dependencies into node_modules/.vite/deps by default, which can cause:
    // 1) aliased react(vuact) not updating automatically
    // 2) multiple copies of vuact being included
    // 3) cjs modules importing vuact (esm) causing errors
    exclude: ['react', 'react-dom'],
  },
});
```

##### Support both React JSX and Vue JSX in one project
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
      // Treat .react.jsx/.react.tsx files as React JSX: exclude them from vueJsx plugin
      // and let esbuild handle them directly.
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
The jsx config here applies to JSX processed by esbuild, and won’t affect the vueJsx plugin.

#### pnpm overrides
This approach does not depend on any bundler. It uses pnpm overrides to replace react/react-dom with vuact/vuact-dom directly.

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

## Examples
https://yinhangfeng.github.io/vuact/examples/

Port Storybook:
- Ant Design: https://yinhangfeng.github.io/vuact/antd/
- MUI: https://yinhangfeng.github.io/vuact/mui/

All sites: https://yinhangfeng.github.io/vuact/

Run the following commands to start the examples locally:
```bash
git clone https://github.com/yinhangfeng/vuact.git
cd vuact
pnpm i
pnpm examples
```

## Compatibility
- Vuact currently targets React 16–19
- Vuact ships ESM only, while React is CJS; you may hit CJS-imports-ESM issues, so please use a modern bundler
- Vuact renders recursively through Vue rather than React Fiber, so concurrent rendering, interruption/replay, and exact commit/effect timing are not fully equivalent; this can affect `useInsertionEffect`, `getSnapshotBeforeUpdate`, Suspense, transitions, and `flushSync`
- DOM events use Vue/standard browser semantics rather than React's complete SyntheticEvent behavior; event delegation and synthesized events such as `input`/`change` may differ
- Test coverage for React-specific form controls, hydration/streaming SSR, legacy context/string refs, and some development warnings is still incomplete, so behavior may differ
- React 19 RSC is not supported
- React internals such as custom reconcilers, persistent renderers, Fiber profiling, and DevTools Fiber integration are outside Vuact's compatibility target
- See the [React 18 upstream test report](docs/react-18-upstream-test-report.md) and [React 19 upstream test report](docs/react-19-upstream-test-report.md) (tracking React 19.3.1) for verified coverage and remaining gaps. For code-level mismatches, search for `TODO vuact0` through `TODO vuact3` (`vuact0` has the highest impact)

## Advanced Configuration

### Configure scheduler
In your entry file, run setupScheduler before any other code. It uses a hack to get Vue’s internal flushJobs function, in order to simulate features like ReactDOM.flushSync.
```ts
import 'vuact/setup-scheduler';
```

### Extend Vue renderer
Used to support things like input change events.

- Replace @vue/runtime-dom with @vuact/runtime-dom to export rendererOptions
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
`3.5.48-vuact.0` is the current `latest`, matching Vue 3.5.48. A `beta` line (currently `3.6.0-rc.21-vuact.0`, take the number from the `beta` dist-tag) is published for the Vue 3.6 RC — only use it together with Vue 3.6 pre-releases.

- In your entry file, run setupRenderer before any other code. It extends rendererOptions internally.
```ts
import 'vuact/setup-renderer';
```

## Development

```sh
pnpm i
pnpm check
pnpm test
```

`pnpm check` is the release gate: oxfmt + root typecheck + port typecheck + peer range assertions + tools unit tests + port L2. `pnpm test` runs the full suite, including Playwright L3, and takes 10+ minutes.

Vue version lines: `next` / `main` carry the newest Vue (stable or RC) as the installed devDependency — the published peer range stays `^3.5.13`. Other lines — the `3.5.13` peer floor and the 3.6 preview — live on `ci/vue-*` branches that `.github/workflows/vue-lines.yml` regenerates from `next` and force-pushes on every run, then runs `check` plus the upstream suites on them. Locally, `pnpm vue:use 3.6` switches an install, `pnpm vue:run 3.6` runs those suites on a line and restores the workspace afterwards, `pnpm vue:publish 3.6 --branch ci/vue-3.6` regenerates a branch by hand (same script the workflow calls), and `pnpm vue:lines` lists the lines. See [docs/vue-reactivity-internals.md](docs/vue-reactivity-internals.md) for why switching happens at install time instead of aliasing two copies.

Trunk dependency updates: `.github/workflows/deps-update.yml` bumps the install-level Vue and React devDeps to the newest stable-or-RC release, runs the gate, and squash-merges into `main` when everything is green. `dependencies` / `peerDependencies` are never touched. `pnpm deps:plan` shows the targets, `pnpm deps:run vue` runs a line locally and restores the workspace, `pnpm deps:publish react --branch deps/react --dry-run` regenerates the branch commit by hand. See [docs/dependency-updates.md](docs/dependency-updates.md).

**The release gate is only `pnpm check` plus building the target package — L3 is not part of the release pipeline.**

Single-package commands:

```sh
pnpm --filter vuact test
pnpm --filter @vuact/antd test:l2
```

Layout:

- `packages/` — the runtime (`vuact`, `vuact-dom`)
- `ports/` — adapter packages (`ports/antd`, `ports/mui`)
- `port-tools/` — codegen, scaffold and the port test harness
- `examples/` — runnable examples
- `docs/` — design notes and upstream test reports

## Performance
Overall performance is close to React for most interaction/rendering scenarios. Because Vuact bridges two runtimes, extreme diff/large-table cases may be slightly slower, and there is still room to reduce memory usage. See JS Framework Benchmark:

- Online results (Chrome 146): https://krausest.github.io/js-framework-benchmark/2026/chrome146.html
<img src="docs/benchmark.png" alt="benchmark" width="300" />

## Documentation

- [Migrating from React to Vue](docs/migrate-react-to-vue.md) — the staged migration path: run the existing React app on the Vue runtime first, then write new features in Vue, then retire React.
- [docs/vuact-port.md](docs/vuact-port.md) — the port plan end to end: codegen schema and export-surface rules, the four test layers, the packaging contract, and the release pipeline.
- [React 18 upstream test report](docs/react-18-upstream-test-report.md) — what passes against the React 18 test suite, and which upstream cases are still unexecuted.
- [React 19 upstream test report](docs/react-19-upstream-test-report.md) — the same for React 19 (tracking upstream v19.3.1).
- [Hydration diagnostics](docs/hydration-diagnostics.md) — why mismatch reporting is off in production, the four-way switch that turns it on, and what still surfaces when it is off.
- [Vue reactivity internals](docs/vue-reactivity-internals.md) — the Vue private APIs vuact depends on, how 3.5 and 3.6 differ in effect scheduling, and the checklist for upgrading Vue.
- [docs/benchmark.png](docs/benchmark.png) — the JS Framework Benchmark screenshot used in the Performance section.

## Ports

Port packages adapt an upstream React UI library into a vuact package, so the whole component set can be imported from Vue without installing the React runtime.

```sh
pnpm add @vuact/antd@alpha antd
pnpm add @vuact/mui@alpha @mui/material @emotion/react @emotion/styled
```

- `@vuact/antd` peers on `antd@^6.7.0`; `@vuact/mui` peers on `@mui/material@^9.6.0`, `@emotion/react@^11.5.0` and `@emotion/styled@^11.3.0`.
- Both peer on `vuact@^0.3.0-alpha.0`, `vuact-dom@^0.3.0-alpha.0` and `vue@^3.5`.
- **Alpha channel only.** `alpha` is the only usable dist-tag: you must pin `@alpha` explicitly. `latest` still points at a placeholder mock, and the public API will change between alpha releases.

Docs sites: [Ant Design port](https://yinhangfeng.github.io/vuact/antd/) · [MUI port](https://yinhangfeng.github.io/vuact/mui/)

## References
- Some design ideas come from [Veaury](https://github.com/gloriasoft/veaury)
- The initial hooks implementation referenced [Preact](https://github.com/preactjs/preact)
- Test cases are borrowed from React

## TODO
- The @vuact/runtime-dom approach isn’t ideal. Hope Vue can officially [export rendererOptions](https://github.com/vuejs/rfcs/discussions/767)
