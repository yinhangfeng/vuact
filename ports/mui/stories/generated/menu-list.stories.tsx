import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/MenuList',
  component: portExports.MenuList,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.MenuList);
    },
  }),
};
