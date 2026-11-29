import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/DialogContentText',
  component: portExports.DialogContentText,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.DialogContentText);
    },
  }),
};
