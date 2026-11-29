import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/CardActions',
  component: portExports.CardActions,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.CardActions);
    },
  }),
};
