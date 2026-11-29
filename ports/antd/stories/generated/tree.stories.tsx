import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/Tree',
  component: portExports.Tree,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.Tree);
    },
  }),
};
