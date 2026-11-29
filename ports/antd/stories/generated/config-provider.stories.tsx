import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/ConfigProvider',
  component: portExports.ConfigProvider,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.ConfigProvider);
    },
  }),
};
