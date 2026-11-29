import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/Statistic',
  component: portExports.Statistic,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.Statistic);
    },
  }),
};
