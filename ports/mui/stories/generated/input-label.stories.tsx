import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/InputLabel',
  component: portExports.InputLabel,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.InputLabel);
    },
  }),
};
