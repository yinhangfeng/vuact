import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/ImageListItemBar',
  component: portExports.ImageListItemBar,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.ImageListItemBar);
    },
  }),
};
