import type { Meta } from '@storybook/vue3-vite';
import * as portExports from '../../src';

const meta: Meta = {
  title: 'Generated/ClickAwayListener',
  component: portExports.ClickAwayListener,
};

export default meta;

export const Smoke = {
  render: () => ({
    setup() {
      return () => (
        <portExports.ClickAwayListener {...({} as any)}>
          <portExports.Paper>Click away content</portExports.Paper>
        </portExports.ClickAwayListener>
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
          <portExports.ClickAwayListener {...({} as any)}>
            {slots}
          </portExports.ClickAwayListener>
        </section>
      );
    },
  }),
};
