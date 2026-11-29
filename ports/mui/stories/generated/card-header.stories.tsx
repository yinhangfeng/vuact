import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/CardHeader',
  component: portExports.CardHeader,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.CardHeader);
    },
  }),
};
