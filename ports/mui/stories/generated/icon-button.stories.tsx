import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/IconButton',
  component: portExports.IconButton,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.IconButton);
    },
  }),
};
