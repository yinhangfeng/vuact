import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/TextareaAutosize',
  component: portExports.TextareaAutosize,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.TextareaAutosize);
    },
  }),
};
