import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/Skeleton',
  component: portExports.Skeleton,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.Skeleton);
    },
  }),
};
