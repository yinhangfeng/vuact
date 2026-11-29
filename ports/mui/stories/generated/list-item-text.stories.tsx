import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/ListItemText',
  component: portExports.ListItemText,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.ListItemText);
    },
  }),
};
