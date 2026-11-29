import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/StepIcon',
  component: portExports.StepIcon,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.StepIcon);
    },
  }),
};
