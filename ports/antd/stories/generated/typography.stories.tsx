import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/Typography',
  component: portExports.Typography,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.Typography);
    },
  }),
};
