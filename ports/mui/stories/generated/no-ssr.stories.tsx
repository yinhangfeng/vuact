import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/NoSsr',
  component: portExports.NoSsr,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.NoSsr);
    },
  }),
};
