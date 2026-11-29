import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/Button',
  component: portExports.Button,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.Button);
    },
  }),
};
