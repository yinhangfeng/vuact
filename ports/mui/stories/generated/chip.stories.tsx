import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/Chip',
  component: portExports.Chip,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.Chip);
    },
  }),
};
