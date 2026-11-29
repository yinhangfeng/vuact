import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/ImageList',
  component: portExports.ImageList,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.ImageList);
    },
  }),
};
