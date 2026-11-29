import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/AccordionActions',
  component: portExports.AccordionActions,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.AccordionActions);
    },
  }),
};
