import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/FormLabel',
  component: portExports.FormLabel,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.FormLabel);
    },
  }),
};
