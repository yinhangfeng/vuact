import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/MenuItem',
  component: portExports.MenuItem,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.MenuItem);
    },
  }),
};
