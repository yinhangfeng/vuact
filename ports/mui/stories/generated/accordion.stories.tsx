import type { Meta } from '@storybook/vue3-vite';
import * as portExports from '../../src';

const meta: Meta = {
  title: 'Generated/Accordion',
  component: portExports.Accordion,
};

export default meta;

export const Smoke = {
  render: () => ({
    setup() {
      return () => (
        <portExports.Accordion {...({} as any)}>
          <portExports.AccordionSummary>
            <span>Summary</span>
          </portExports.AccordionSummary>
          <portExports.AccordionDetails>
            <span>Details</span>
          </portExports.AccordionDetails>
        </portExports.Accordion>
      );
    },
  }),
};

export const SlotDefault = {
  render: () => ({
    setup() {
      const slots = {
        default: () => (
          <span data-testid="state-slot-default-slot">slot:default</span>
        ),
      };
      return () => (
        <section data-testid="slot-default">
          <output data-testid="state-slot-default">slot:default</output>
          <portExports.Accordion {...({} as any)}>
            {slots}
          </portExports.Accordion>
        </section>
      );
    },
  }),
};
