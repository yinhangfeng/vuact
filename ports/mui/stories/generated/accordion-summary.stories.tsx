import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/AccordionSummary',
  component: portExports.AccordionSummary,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.AccordionSummary);
    },
  }),
};
