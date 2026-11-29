import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/FormHelperText',
  component: portExports.FormHelperText,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.FormHelperText);
    },
  }),
};
