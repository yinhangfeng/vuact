import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/StepLabel',
  component: portExports.StepLabel,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.StepLabel);
    },
  }),
};
