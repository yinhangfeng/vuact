import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/Progress',
  component: portExports.Progress,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.Progress);
    },
  }),
};
