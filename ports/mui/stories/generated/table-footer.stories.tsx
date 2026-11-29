import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/TableFooter',
  component: portExports.TableFooter,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.TableFooter);
    },
  }),
};
