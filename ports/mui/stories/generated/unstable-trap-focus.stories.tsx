import type { Meta } from '@storybook/vue3-vite';
import * as portExports from '../../src';

const meta: Meta = {
  title: 'Generated/Unstable_TrapFocus',
  component: portExports.Unstable_TrapFocus,
};

export default meta;

export const Smoke = {
  render: () => ({
    setup() {
      return () => (
        <portExports.Unstable_TrapFocus {...({ open: true } as any)}>
          <portExports.Paper>
            <portExports.Button>Focusable button</portExports.Button>
          </portExports.Paper>
        </portExports.Unstable_TrapFocus>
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
          <portExports.Unstable_TrapFocus {...({ open: true } as any)}>
            {slots}
          </portExports.Unstable_TrapFocus>
        </section>
      );
    },
  }),
};
