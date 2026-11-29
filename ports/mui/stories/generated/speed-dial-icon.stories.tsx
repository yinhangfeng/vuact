import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/SpeedDialIcon',
  component: portExports.SpeedDialIcon,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.SpeedDialIcon);
    },
  }),
};
