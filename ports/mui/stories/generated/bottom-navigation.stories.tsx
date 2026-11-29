import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/BottomNavigation',
  component: portExports.BottomNavigation,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.BottomNavigation);
    },
  }),
};
