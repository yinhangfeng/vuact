import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/MobileStepper',
  component: portExports.MobileStepper,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.MobileStepper);
    },
  }),
};
