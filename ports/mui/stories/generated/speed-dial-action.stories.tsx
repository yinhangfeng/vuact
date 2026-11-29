import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/SpeedDialAction',
  component: portExports.SpeedDialAction,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.SpeedDialAction);
    },
  }),
};
