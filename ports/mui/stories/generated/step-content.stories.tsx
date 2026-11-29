import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/StepContent',
  component: portExports.StepContent,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.StepContent);
    },
  }),
};
