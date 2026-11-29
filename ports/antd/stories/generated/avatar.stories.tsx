import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/Avatar',
  component: portExports.Avatar,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.Avatar);
    },
  }),
};
