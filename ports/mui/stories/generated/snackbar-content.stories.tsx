import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/SnackbarContent',
  component: portExports.SnackbarContent,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.SnackbarContent);
    },
  }),
};
