import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/CardContent',
  component: portExports.CardContent,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.CardContent);
    },
  }),
};
