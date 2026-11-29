import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/Result',
  component: portExports.Result,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.Result);
    },
  }),
};
