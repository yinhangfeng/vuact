import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/Splitter',
  component: portExports.Splitter,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.Splitter);
    },
  }),
};
