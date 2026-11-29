import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/TableRow',
  component: portExports.TableRow,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.TableRow);
    },
  }),
};
