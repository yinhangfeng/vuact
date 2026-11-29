import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/Image',
  component: portExports.Image,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.Image);
    },
  }),
};
