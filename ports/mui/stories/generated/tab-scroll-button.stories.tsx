import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/TabScrollButton',
  component: portExports.TabScrollButton,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.TabScrollButton);
    },
  }),
};
