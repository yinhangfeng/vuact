import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/QRCode',
  component: portExports.QRCode,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.QRCode);
    },
  }),
};
