import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/Divider',
  component: portExports.Divider,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.Divider);
    },
  }),
};
