import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/Table',
  component: portExports.Table,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.Table);
    },
  }),
};
