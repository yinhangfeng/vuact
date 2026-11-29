import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/Col',
  component: portExports.Col,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.Col);
    },
  }),
};
