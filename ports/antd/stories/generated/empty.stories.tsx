import type { Meta } from '@storybook/vue3-vite';
import * as portExports from '../../src';

const meta: Meta = {
  title: 'Generated/Empty',
  component: portExports.Empty,
};

export default meta;

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.Empty {...({} as any)} />;
    },
  }),
};

export const SlotDescription = {
  render: () => ({
    setup() {
      const slots = {
        description: () => (
          <span data-testid="state-slot-description-slot">
            slot:description
          </span>
        ),
      };
      return () => (
        <section data-testid="slot-description">
          <output data-testid="state-slot-description">slot:description</output>
          <portExports.Empty {...({} as any)}>{slots}</portExports.Empty>
        </section>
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
          <portExports.Empty {...({} as any)}>{slots}</portExports.Empty>
        </section>
      );
    },
  }),
};
