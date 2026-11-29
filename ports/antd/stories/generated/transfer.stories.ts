import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/Transfer',
  component: portExports.Transfer,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.Transfer);
    },
  }),
};
