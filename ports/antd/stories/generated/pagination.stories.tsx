import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/Pagination',
  component: portExports.Pagination,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.Pagination);
    },
  }),
};
