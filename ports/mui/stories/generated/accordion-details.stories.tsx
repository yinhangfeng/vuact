import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/AccordionDetails',
  component: portExports.AccordionDetails,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.AccordionDetails);
    },
  }),
};
