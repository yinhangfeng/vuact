import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/ClickAwayListener',
  component: portExports.ClickAwayListener,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.ClickAwayListener);
    },
  }),
};
