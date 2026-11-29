import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/FloatButton',
  component: portExports.FloatButton,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.FloatButton);
    },
  }),
};
