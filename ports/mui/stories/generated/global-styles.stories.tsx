import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/GlobalStyles',
  component: portExports.GlobalStyles,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.GlobalStyles);
    },
  }),
};
