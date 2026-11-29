import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/AutoComplete',
  component: portExports.AutoComplete,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.AutoComplete);
    },
  }),
};
