import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/FormControlLabel',
  component: portExports.FormControlLabel,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.FormControlLabel);
    },
  }),
};
