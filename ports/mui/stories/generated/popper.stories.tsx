import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/Popper',
  component: portExports.Popper,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.Popper);
    },
  }),
};
