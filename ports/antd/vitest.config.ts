import { defineConfig } from 'vitest/config';
import commonjs from 'vite-plugin-commonjs';

export default defineConfig({
  plugins: [commonjs()],
  optimizeDeps: {
    exclude: ['react', 'react-dom'],
  },
  ssr: {
    noExternal: true,
  },
  resolve: {
    alias: [
      { find: /^antd$/, replacement: 'antd/es' },
      { find: 'react/jsx-runtime', replacement: 'vuact/jsx-runtime' },
      { find: 'react/jsx-dev-runtime', replacement: 'vuact/jsx-dev-runtime' },
      { find: /^react$/, replacement: 'vuact' },
      { find: 'react-dom/client', replacement: 'vuact-dom/client' },
      { find: 'react-dom/server', replacement: 'vuact-dom/server' },
      { find: 'react-dom/test-utils', replacement: 'vuact-dom/test-utils' },
      { find: /^react-dom$/, replacement: 'vuact-dom' },
      {
        find: /^@ant-design\/cssinjs-utils$/,
        replacement: '@ant-design/cssinjs-utils/es',
      },
      {
        find: /^@ant-design\/cssinjs$/,
        replacement: '@ant-design/cssinjs/es',
      },
      { find: /^@rc-component\/util$/, replacement: '@rc-component/util/es' },
      {
        find: /^@rc-component\/motion$/,
        replacement: '@rc-component/motion/es',
      },
      { find: /^@rc-component\/steps$/, replacement: '@rc-component/steps/es' },
      {
        find: /^@rc-component\/pagination$/,
        replacement: '@rc-component/pagination/es',
      },
      {
        find: /^@rc-component\/notification$/,
        replacement: '@rc-component/notification/es',
      },
      {
        find: /^@rc-component\/drawer$/,
        replacement: '@rc-component/drawer/es',
      },
      {
        find: /^@rc-component\/dialog$/,
        replacement: '@rc-component/dialog/es',
      },
      { find: /^@rc-component\/form$/, replacement: '@rc-component/form/es' },
      { find: /^@rc-component\/image$/, replacement: '@rc-component/image/es' },
      {
        find: /^@rc-component\/mutate-observer$/,
        replacement: '@rc-component/mutate-observer/es',
      },
      {
        find: /^@rc-component\/portal$/,
        replacement: '@rc-component/portal/es',
      },
      { find: /^@rc-component\/tour$/, replacement: '@rc-component/tour/es' },
      {
        find: /^@rc-component\/trigger$/,
        replacement: '@rc-component/trigger/es',
      },
      {
        find: /^@rc-component\/resize-observer$/,
        replacement: '@rc-component/resize-observer/es',
      },
      { find: /^@rc-component\/input$/, replacement: '@rc-component/input/es' },
      {
        find: /^@rc-component\/input-number$/,
        replacement: '@rc-component/input-number/es',
      },
      {
        find: /^@rc-component\/select$/,
        replacement: '@rc-component/select/es',
      },
      {
        find: /^@rc-component\/mentions$/,
        replacement: '@rc-component/mentions/es',
      },
      {
        find: /^@rc-component\/checkbox$/,
        replacement: '@rc-component/checkbox/es',
      },
      { find: /^@rc-component\/tabs$/, replacement: '@rc-component/tabs/es' },
      {
        find: /^@rc-component\/switch$/,
        replacement: '@rc-component/switch/es',
      },
      {
        find: /^@rc-component\/slider$/,
        replacement: '@rc-component/slider/es',
      },
      {
        find: /^@rc-component\/segmented$/,
        replacement: '@rc-component/segmented/es',
      },
      { find: /^@rc-component\/rate$/, replacement: '@rc-component/rate/es' },
      {
        find: /^@rc-component\/color-picker$/,
        replacement: '@rc-component/color-picker/es',
      },
      {
        find: /^@rc-component\/cascader$/,
        replacement: '@rc-component/cascader/es',
      },
      { find: /^@rc-component\/menu$/, replacement: '@rc-component/menu/es' },
      { find: /^@rc-component\/table$/, replacement: '@rc-component/table/es' },
      { find: /^@rc-component\/tree$/, replacement: '@rc-component/tree/es' },
      {
        find: /^@rc-component\/tree-select$/,
        replacement: '@rc-component/tree-select/es',
      },
      {
        find: /^@rc-component\/upload$/,
        replacement: '@rc-component/upload/es',
      },
      {
        find: /^@rc-component\/qrcode$/,
        replacement: '@rc-component/qrcode/es',
      },
      {
        find: /^@emotion\/hash$/,
        replacement: '@emotion/hash/dist/hash.esm.js',
      },
    ],
  },
  test: {
    environment: 'jsdom',
    globals: true,
    // tests/generated 与 tests/component 都属于 vitest L2 范围；
    // tests/visual 与 tests/component-e2e 由 Playwright 接管。
    include: ['tests/generated/**/*.spec.ts', 'tests/component/**/*.spec.ts'],
    css: true,
    setupFiles: ['../../test/setup-environment.ts'],
    server: {
      deps: {
        inline: [/^antd(\/.*)?$/, /^@ant-design\//, /^@rc-component\//, /^rc-/],
      },
    },
  },
});
