import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/ListItemIcon',
  component: portExports.ListItemIcon,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.ListItemIcon);
    },
  }),
};
