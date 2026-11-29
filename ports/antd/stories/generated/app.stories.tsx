import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/App',
  component: portExports.App,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.App);
    },
  }),
};
