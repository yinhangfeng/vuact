import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/ListItemAvatar',
  component: portExports.ListItemAvatar,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.ListItemAvatar);
    },
  }),
};
