import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/Anchor',
  component: portExports.Anchor,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.Anchor);
    },
  }),
};
