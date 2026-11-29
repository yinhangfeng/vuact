import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/Row',
  component: portExports.Row,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.Row);
    },
  }),
};
