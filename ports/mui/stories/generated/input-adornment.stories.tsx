import type { Meta } from '@storybook/vue3-vite';
import * as portExports from '../../src';

const meta: Meta = {
  title: 'Generated/InputAdornment',
  component: portExports.InputAdornment,
};

export default meta;

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.InputAdornment {...({} as any)} />;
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
          <portExports.InputAdornment {...({} as any)}>
            {slots}
          </portExports.InputAdornment>
        </section>
      );
    },
  }),
};
