import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/Menu',
  component: portExports.Menu,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.Menu);
    },
  }),
};
