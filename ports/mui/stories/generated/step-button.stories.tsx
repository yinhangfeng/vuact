import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/StepButton',
  component: portExports.StepButton,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.StepButton);
    },
  }),
};
