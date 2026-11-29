import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/Paper',
  component: portExports.Paper,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.Paper);
    },
  }),
};
