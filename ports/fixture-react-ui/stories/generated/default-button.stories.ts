import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/DefaultButton',
  component: portExports.DefaultButton,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.DefaultButton);
    },
  }),
};
