import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/BottomNavigationAction',
  component: portExports.BottomNavigationAction,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.BottomNavigationAction);
    },
  }),
};
