import type { StorybookConfig } from '@storybook/vue3-vite';
import vueJsx from '@vitejs/plugin-vue-jsx';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { mergeConfig } from 'vite';

const repoRoot = fileURLToPath(new URL('../../../', import.meta.url));
const vuactSrc = join(repoRoot, 'packages/vuact/src');
const vuactDomSrc = join(repoRoot, 'packages/vuact-dom/src');

const config: StorybookConfig = {
  stories: [
    '../stories/**/*.mdx',
    '../stories/**/*.stories.@(js|jsx|mjs|ts|tsx)',
  ],
  // 默认不启用 docs addon：addon-docs 会在 preview iframe 中重新引入原始 react-dom，
  // 导致 React UI 库 wrapper 无法运行在 Vuact runtime 之上。
  addons: [],
  staticDirs: ['../public'],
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
          'react/jsx-runtime': join(vuactSrc, 'jsx-runtime.ts'),
          'react/jsx-dev-runtime': join(vuactSrc, 'jsx-dev-runtime.ts'),
          react: join(vuactSrc, 'index.ts'),
          'react-dom/client': join(vuactDomSrc, 'client.ts'),
          'react-dom/server': join(vuactDomSrc, 'server.ts'),
          'react-dom/test-utils': join(vuactDomSrc, 'test-utils.ts'),
          'react-dom': join(vuactDomSrc, 'index.ts'),
          'vuact/setup-scheduler': join(vuactSrc, 'setup-scheduler.ts'),
          'vuact/setup-renderer': join(vuactSrc, 'setup-renderer.ts'),
          'vuact/jsx-runtime': join(vuactSrc, 'jsx-runtime.ts'),
          'vuact/jsx-dev-runtime': join(vuactSrc, 'jsx-dev-runtime.ts'),
          vuact: join(vuactSrc, 'index.ts'),
          'vuact-dom/register-dom-components': join(
            vuactDomSrc,
            'register-dom-components.ts'
          ),
          'vuact-dom/client': join(vuactDomSrc, 'client.ts'),
          'vuact-dom/server': join(vuactDomSrc, 'server.ts'),
          'vuact-dom/test-utils': join(vuactDomSrc, 'test-utils.ts'),
          'vuact-dom': join(vuactDomSrc, 'index.ts'),
        },
      },
    });
  },
};

export default config;
