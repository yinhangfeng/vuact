import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/Tab',
  component: portExports.Tab,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.Tab);
    },
  }),
};
