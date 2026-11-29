import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/TableContainer',
  component: portExports.TableContainer,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.TableContainer);
    },
  }),
};
