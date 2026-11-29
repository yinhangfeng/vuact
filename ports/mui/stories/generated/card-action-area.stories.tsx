import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/CardActionArea',
  component: portExports.CardActionArea,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.CardActionArea);
    },
  }),
};
