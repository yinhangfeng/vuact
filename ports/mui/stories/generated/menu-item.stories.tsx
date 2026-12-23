import type { Meta } from '@storybook/vue3-vite';
import * as portExports from '../../src';

const meta: Meta = {
  title: 'Generated/MenuItem',
  component: portExports.MenuItem,
};

export default meta;

export const Smoke = {
  render: () => ({
    setup() {
      return () => (
        <portExports.MenuList>
          <portExports.MenuItem {...({} as any)}>
            <portExports.Typography>Menu item</portExports.Typography>
          </portExports.MenuItem>
        </portExports.MenuList>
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
          <portExports.MenuItem {...({} as any)}>{slots}</portExports.MenuItem>
        </section>
      );
    },
  }),
};
