// 必须在其他 preview 逻辑之前初始化 Vuact runtime，
// 让 r2v 包装组件复用 Vue 的调度器、渲染器和 DOM 注册。
import 'vuact/setup-scheduler';
import 'vuact/setup-renderer';
import 'vuact-dom/register-dom-components';
import type { Preview } from '@storybook/vue3-vite';
import '@fontsource/roboto/300.css';
import '@fontsource/roboto/400.css';
import '@fontsource/roboto/500.css';
import '@fontsource/roboto/700.css';
import { withMuiDocs } from '../stories/support/DocsDecorator';

const preview: Preview = {
  decorators: [withMuiDocs],
  globalTypes: {
    muiColorMode: {
      name: 'MUI Theme',
      description: 'Material UI docs color mode',
      toolbar: {
        icon: 'mirror',
        items: [
          { value: 'light', title: 'Light', icon: 'sun' },
          { value: 'dark', title: 'Dark', icon: 'moon' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    muiColorMode: 'light',
  },
  parameters: {
    layout: 'fullscreen',
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
};

export default preview;
