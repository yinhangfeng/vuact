import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/Calendar',
  component: portExports.Calendar,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.Calendar);
    },
  }),
};
