import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/Flex',
  component: portExports.Flex,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.Flex);
    },
  }),
};
