import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/Toolbar',
  component: portExports.Toolbar,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.Toolbar);
    },
  }),
};
