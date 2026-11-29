import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/Tag',
  component: portExports.Tag,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.Tag);
    },
  }),
};
