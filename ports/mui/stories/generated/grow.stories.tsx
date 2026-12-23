import type { Meta } from '@storybook/vue3-vite';
import * as portExports from '../../src';

const meta: Meta = {
  title: 'Generated/Grow',
  component: portExports.Grow,
};

export default meta;

export const Smoke = {
  render: () => ({
    setup() {
      return () => (
        <portExports.Grow {...({ in: true } as any)}>
          <portExports.Paper>Transition content</portExports.Paper>
        </portExports.Grow>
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
          <portExports.Grow {...({ in: true } as any)}>
            {slots}
          </portExports.Grow>
        </section>
      );
    },
  }),
};
