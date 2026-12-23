import type { Meta } from '@storybook/vue3-vite';
import * as portExports from '../../src';

const meta: Meta = {
  title: 'Generated/Fade',
  component: portExports.Fade,
};

export default meta;

export const Smoke = {
  render: () => ({
    setup() {
      return () => (
        <portExports.Fade {...({ in: true } as any)}>
          <portExports.Paper>Transition content</portExports.Paper>
        </portExports.Fade>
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
          <portExports.Fade {...({ in: true } as any)}>
            {slots}
          </portExports.Fade>
        </section>
      );
    },
  }),
};
