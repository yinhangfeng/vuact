import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/List',
  component: portExports.List,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.List);
    },
  }),
};
