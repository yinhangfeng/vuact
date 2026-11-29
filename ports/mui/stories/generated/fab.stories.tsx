import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/Fab',
  component: portExports.Fab,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.Fab);
    },
  }),
};
