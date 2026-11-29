import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/Carousel',
  component: portExports.Carousel,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.Carousel);
    },
  }),
};
