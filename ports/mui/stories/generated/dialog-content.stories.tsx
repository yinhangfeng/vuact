import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/DialogContent',
  component: portExports.DialogContent,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.DialogContent);
    },
  }),
};
