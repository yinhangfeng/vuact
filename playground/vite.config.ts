import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import vueJsx from '@vitejs/plugin-vue-jsx';
import commonjs from 'vite-plugin-commonjs';

const aliasReact = process.env.ALIAS_REACT === 'true';
const benchProfile = process.env.VUACT_BENCH_PROFILE === 'true';
// Vue JSX 基线对照单独占一个 dev server。vueJsx 插件会全局接管 .jsx 的 esbuild
// jsx 处理，和 React 用例（由 vite-plugin-commonjs 默认 jsx 编译）在同一 config 下冲突，
// 因此用环境变量隔离：只有 VUE_JSX_BENCH=true 的 server 才加载 vueJsx 并跑 vue-jsx。
const vueJsxBench = process.env.VUE_JSX_BENCH === 'true';

function resolvePath(path: string) {
  return fileURLToPath(new URL(path, import.meta.url));
}

// https://vitejs.dev/config/
export default defineConfig({
  cacheDir: aliasReact
    ? 'node_modules/.vite-vuact'
    : vueJsxBench
      ? 'node_modules/.vite-vue-jsx'
      : 'node_modules/.vite-react',
  define: {
    __TEST_SCHEDULER__: true,
    // 默认保持 production-like benchmark；只有显式启用 profiling 时才让 __DEV__ 分支参与构建。
    __DEV__: benchProfile,
    __VUACT_SKIP_TEST__: true,
  },
  plugins: [
    commonjs() as any,
    vue(),
    // 仅 VUE_JSX_BENCH=true 的 server 启用 vueJsx 编译官方 keyed/vue-jsx 用例作为 Vue 基线对照。
    ...(vueJsxBench
      ? [
          vueJsx({
            include:
              /js-framework-benchmark\/frameworks\/keyed\/vue-jsx\/.+\.jsx$/,
          }),
        ]
      : []),
  ],
  resolve: {
    alias: {
      '@': resolvePath('./src'),
      'scheduler/vuact_mock': resolvePath('../test/scheduler-mock'),

      ...(aliasReact
        ? {
            'react/jsx-runtime': resolvePath(
              '../packages/vuact/src/jsx-runtime'
            ),
            'react/jsx-dev-runtime': resolvePath(
              '../packages/vuact/src/jsx-dev-runtime'
            ),
            react: resolvePath('../packages/vuact'),
            'react-dom/test-utils': resolvePath(
              '../packages/vuact-dom/src/test-utils'
            ),
            'react-dom/client': resolvePath('../packages/vuact-dom/src/client'),
            'react-dom/server': resolvePath('../packages/vuact-dom/src/server'),
            'react-dom': resolvePath('../packages/vuact-dom'),
          }
        : undefined),
    },
  },
  optimizeDeps: {
    /**
     * 设置 alias 之后能让 node_modules 中的模块比如 react-redux 依赖的 react 改成 vuact，但是 vite 默认会将 node_modules 中的依赖提前构建到
     * node_modules/.vite/deps 中，导致 alias 的 react(vuact) 1. 不会自动更新 2. 引入多份 vuact
     */
    exclude: aliasReact ? ['react', 'react-dom'] : [],
    // noDiscovery: true,
  },
  server: {
    port: 8008,
    open: true,
  },
  build: {
    target: 'esnext',
    minify: false,
    rollupOptions: {
      input: {
        // main: resolvePath('./test.html'),
        main: resolvePath('./index.html'),
        bench: resolvePath('./bench.html'),
      },
    },
  },
});
