import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/Step',
  component: portExports.Step,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.Step);
    },
  }),
};
