import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/Watermark',
  component: portExports.Watermark,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.Watermark);
    },
  }),
};
