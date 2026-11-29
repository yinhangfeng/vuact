import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/Grow',
  component: portExports.Grow,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.Grow);
    },
  }),
};
