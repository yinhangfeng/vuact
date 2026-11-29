import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/Box',
  component: portExports.Box,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.Box);
    },
  }),
};
