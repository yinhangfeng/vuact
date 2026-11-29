import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/Breadcrumb',
  component: portExports.Breadcrumb,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.Breadcrumb);
    },
  }),
};
