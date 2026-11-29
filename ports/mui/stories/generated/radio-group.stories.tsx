import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/RadioGroup',
  component: portExports.RadioGroup,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.RadioGroup);
    },
  }),
};
