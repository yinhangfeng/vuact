import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/TablePaginationActions',
  component: portExports.TablePaginationActions,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.TablePaginationActions);
    },
  }),
};
