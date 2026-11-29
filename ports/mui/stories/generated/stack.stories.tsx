import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/Stack',
  component: portExports.Stack,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.Stack);
    },
  }),
};
