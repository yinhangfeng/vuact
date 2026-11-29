import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/Layout',
  component: portExports.Layout,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.Layout);
    },
  }),
};
