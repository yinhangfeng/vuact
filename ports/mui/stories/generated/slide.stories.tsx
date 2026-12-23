import type { Meta } from '@storybook/vue3-vite';
import * as portExports from '../../src';

const meta: Meta = {
  title: 'Generated/Slide',
  component: portExports.Slide,
};

export default meta;

export const Smoke = {
  render: () => ({
    setup() {
      return () => (
        <portExports.Slide {...({ in: true, direction: 'up' } as any)}>
          <portExports.Paper>Transition content</portExports.Paper>
        </portExports.Slide>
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
          <portExports.Slide {...({ in: true, direction: 'up' } as any)}>
            {slots}
          </portExports.Slide>
        </section>
      );
    },
  }),
};
