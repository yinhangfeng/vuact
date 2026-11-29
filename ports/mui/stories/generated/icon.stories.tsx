import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/Icon',
  component: portExports.Icon,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.Icon);
    },
  }),
};
