import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/Card',
  component: portExports.Card,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.Card);
    },
  }),
};
