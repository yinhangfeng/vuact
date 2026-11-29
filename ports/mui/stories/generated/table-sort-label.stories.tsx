import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/TableSortLabel',
  component: portExports.TableSortLabel,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.TableSortLabel);
    },
  }),
};
