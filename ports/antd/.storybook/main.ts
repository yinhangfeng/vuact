import type { StorybookConfig } from '@storybook/vue3-vite';
import vueJsx from '@vitejs/plugin-vue-jsx';
import { mergeConfig } from 'vite';

const config: StorybookConfig = {
  stories: [
    '../stories/**/*.mdx',
    '../stories/**/*.stories.@(js|jsx|mjs|ts|tsx)',
  ],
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
      optimizeDeps: {
        exclude: ['react', 'react-dom'],
      },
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
