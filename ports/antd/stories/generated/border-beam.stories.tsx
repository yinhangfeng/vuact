import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/BorderBeam',
  component: portExports.BorderBeam,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.BorderBeam);
    },
  }),
};
