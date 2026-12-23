import type { Meta } from '@storybook/vue3-vite';
import * as portExports from '../../src';

const meta: Meta = {
  title: 'Generated/AccordionSummary',
  component: portExports.AccordionSummary,
};

export default meta;

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.AccordionSummary {...({} as any)} />;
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
          <portExports.AccordionSummary {...({} as any)}>
            {slots}
          </portExports.AccordionSummary>
        </section>
      );
    },
  }),
};
