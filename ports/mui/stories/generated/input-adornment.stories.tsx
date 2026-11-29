import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/InputAdornment',
  component: portExports.InputAdornment,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.InputAdornment);
    },
  }),
};
