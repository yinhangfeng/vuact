import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/BackTop',
  component: portExports.BackTop,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.BackTop);
    },
  }),
};
