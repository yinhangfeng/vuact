// 必须在其他 preview 逻辑之前初始化 Vuact runtime，
// 让 r2v 包装组件复用 Vue 的调度器、渲染器和 DOM 注册。
import 'vuact/setup-scheduler';
import 'vuact/setup-renderer';
import 'vuact-dom/register-dom-components';
import type { Preview } from '@storybook/vue3-vite';

const preview: Preview = {
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
};

export default preview;
