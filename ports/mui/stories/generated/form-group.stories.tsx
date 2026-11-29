import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/FormGroup',
  component: portExports.FormGroup,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.FormGroup);
    },
  }),
};
