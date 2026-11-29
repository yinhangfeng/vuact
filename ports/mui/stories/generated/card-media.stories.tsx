import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/CardMedia',
  component: portExports.CardMedia,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.CardMedia);
    },
  }),
};
