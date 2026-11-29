import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/Unstable_TrapFocus',
  component: portExports.Unstable_TrapFocus,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.Unstable_TrapFocus);
    },
  }),
};
