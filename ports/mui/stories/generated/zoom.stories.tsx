import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/Zoom',
  component: portExports.Zoom,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.Zoom);
    },
  }),
};
