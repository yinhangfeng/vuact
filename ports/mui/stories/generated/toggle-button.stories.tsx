import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/ToggleButton',
  component: portExports.ToggleButton,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.ToggleButton);
    },
  }),
};
