import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/Alert',
  component: portExports.Alert,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.Alert);
    },
  }),
};
