import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/SwipeableDrawer',
  component: portExports.SwipeableDrawer,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.SwipeableDrawer);
    },
  }),
};
