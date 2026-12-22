import type { StorybookConfig } from '@storybook/vue3-vite';
import vueJsx from '@vitejs/plugin-vue-jsx';
import { mergeConfig } from 'vite';

const config: StorybookConfig = {
  stories: [
    '../stories/**/*.mdx',
    '../stories/**/*.stories.@(js|jsx|mjs|ts|tsx)',
  ],
  // 默认不启用 docs addon：addon-docs 会在 preview iframe 中重新引入原始 react-dom，
  // 导致 React UI 库 wrapper 无法运行在 Vuact runtime 之上。
  addons: [],
  framework: {
    name: '@storybook/vue3-vite',
    options: {
      docgen: 'vue-component-meta',
    },
  },
  viteFinal(baseConfig) {
    return mergeConfig(baseConfig, {
      plugins: [vueJsx()],
      define: {
        __TEST_SCHEDULER__: true,
        __DEV__: false,
        __VUACT_SKIP_TEST__: true,
      },
      // 阻止 Vite 预构建原始 React 包，使 alias 在 preview iframe 中真正生效。
      optimizeDeps: {
        exclude: ['react', 'react-dom'],
      },
      // 将 React 生态库的入口解析到 Vuact 实现，确保 Storybook 中的
      // r2v 包装组件运行在 Vuact runtime 之上。
      resolve: {
        alias: {
          'react/jsx-runtime': 'vuact/jsx-runtime',
          'react/jsx-dev-runtime': 'vuact/jsx-dev-runtime',
          react: 'vuact',
          'react-dom/client': 'vuact-dom/client',
          'react-dom/server': 'vuact-dom/server',
          'react-dom/test-utils': 'vuact-dom/test-utils',
          'react-dom': 'vuact-dom',
        },
      },
    });
  },
};

export default config;
