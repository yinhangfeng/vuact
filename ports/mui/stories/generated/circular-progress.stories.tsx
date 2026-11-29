import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/CircularProgress',
  component: portExports.CircularProgress,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.CircularProgress);
    },
  }),
};
