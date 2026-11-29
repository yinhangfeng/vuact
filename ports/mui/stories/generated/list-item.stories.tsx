import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/ListItem',
  component: portExports.ListItem,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.ListItem);
    },
  }),
};
