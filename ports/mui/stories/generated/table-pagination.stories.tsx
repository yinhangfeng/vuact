import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/TablePagination',
  component: portExports.TablePagination,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.TablePagination);
    },
  }),
};
