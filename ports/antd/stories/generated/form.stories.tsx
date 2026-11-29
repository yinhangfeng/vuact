import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/Form',
  component: portExports.Form,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.Form);
    },
  }),
};
