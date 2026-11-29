import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/Container',
  component: portExports.Container,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.Container);
    },
  }),
};
