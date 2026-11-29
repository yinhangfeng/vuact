import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/Space',
  component: portExports.Space,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.Space);
    },
  }),
};
