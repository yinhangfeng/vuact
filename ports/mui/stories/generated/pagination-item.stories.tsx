import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/PaginationItem',
  component: portExports.PaginationItem,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.PaginationItem);
    },
  }),
};
