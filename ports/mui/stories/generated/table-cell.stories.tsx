import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/TableCell',
  component: portExports.TableCell,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.TableCell);
    },
  }),
};
