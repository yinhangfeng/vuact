import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/Grid',
  component: portExports.Grid,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.Grid);
    },
  }),
};
