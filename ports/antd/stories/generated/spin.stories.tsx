import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/Spin',
  component: portExports.Spin,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.Spin);
    },
  }),
};
