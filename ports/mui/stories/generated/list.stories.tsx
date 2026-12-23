import type { Meta } from '@storybook/vue3-vite';
import * as portExports from '../../src';

const meta: Meta = {
  title: 'Generated/List',
  component: portExports.List,
};

export default meta;

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.List {...({} as any)} />;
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
          <portExports.List {...({} as any)}>{slots}</portExports.List>
        </section>
      );
    },
  }),
};
