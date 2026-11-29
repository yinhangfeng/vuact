import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/CssBaseline',
  component: portExports.CssBaseline,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.CssBaseline);
    },
  }),
};
