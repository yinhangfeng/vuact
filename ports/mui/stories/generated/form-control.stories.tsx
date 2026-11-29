import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/FormControl',
  component: portExports.FormControl,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.FormControl);
    },
  }),
};
