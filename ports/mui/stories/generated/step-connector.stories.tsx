import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/StepConnector',
  component: portExports.StepConnector,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.StepConnector);
    },
  }),
};
