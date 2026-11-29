import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/DialogActions',
  component: portExports.DialogActions,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.DialogActions);
    },
  }),
};
