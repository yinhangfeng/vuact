import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/ButtonGroup',
  component: portExports.ButtonGroup,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.ButtonGroup);
    },
  }),
};
