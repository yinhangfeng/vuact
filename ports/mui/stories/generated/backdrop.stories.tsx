import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/Backdrop',
  component: portExports.Backdrop,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.Backdrop);
    },
  }),
};
