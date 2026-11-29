import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/Breadcrumbs',
  component: portExports.Breadcrumbs,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.Breadcrumbs);
    },
  }),
};
