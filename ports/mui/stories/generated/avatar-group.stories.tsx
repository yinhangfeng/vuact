import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/AvatarGroup',
  component: portExports.AvatarGroup,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.AvatarGroup);
    },
  }),
};
