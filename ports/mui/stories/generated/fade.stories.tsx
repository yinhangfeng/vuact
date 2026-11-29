import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/Fade',
  component: portExports.Fade,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.Fade);
    },
  }),
};
