import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/Empty',
  component: portExports.Empty,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.Empty);
    },
  }),
};
