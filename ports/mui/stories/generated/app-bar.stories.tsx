import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/AppBar',
  component: portExports.AppBar,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.AppBar);
    },
  }),
};
