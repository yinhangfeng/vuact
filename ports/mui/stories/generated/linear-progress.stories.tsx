import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/LinearProgress',
  component: portExports.LinearProgress,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.LinearProgress);
    },
  }),
};
