import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/ListSubheader',
  component: portExports.ListSubheader,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.ListSubheader);
    },
  }),
};
