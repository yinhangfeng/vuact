import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/AlertTitle',
  component: portExports.AlertTitle,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.AlertTitle);
    },
  }),
};
