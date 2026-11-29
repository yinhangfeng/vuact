import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/ListItemSecondaryAction',
  component: portExports.ListItemSecondaryAction,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.ListItemSecondaryAction);
    },
  }),
};
