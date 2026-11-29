import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/Badge',
  component: portExports.Badge,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.Badge);
    },
  }),
};
