import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/ImageListItem',
  component: portExports.ImageListItem,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.ImageListItem);
    },
  }),
};
