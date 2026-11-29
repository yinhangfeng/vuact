import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/Affix',
  component: portExports.Affix,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.Affix);
    },
  }),
};
