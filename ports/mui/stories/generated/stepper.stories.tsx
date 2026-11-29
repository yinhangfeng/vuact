import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/Stepper',
  component: portExports.Stepper,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.Stepper);
    },
  }),
};
