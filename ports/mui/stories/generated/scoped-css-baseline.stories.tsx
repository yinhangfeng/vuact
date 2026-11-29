import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/ScopedCssBaseline',
  component: portExports.ScopedCssBaseline,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.ScopedCssBaseline);
    },
  }),
};
