import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/Descriptions',
  component: portExports.Descriptions,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.Descriptions);
    },
  }),
};
