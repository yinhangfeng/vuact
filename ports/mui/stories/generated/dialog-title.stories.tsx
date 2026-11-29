import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/DialogTitle',
  component: portExports.DialogTitle,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.DialogTitle);
    },
  }),
};
