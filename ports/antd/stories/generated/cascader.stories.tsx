import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/Cascader',
  component: portExports.Cascader,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.Cascader);
    },
  }),
};
