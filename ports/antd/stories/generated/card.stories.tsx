import type { Meta } from '@storybook/vue3-vite';
import * as portExports from '../../src';

const meta: Meta = {
  title: 'Generated/Card',
  component: portExports.Card,
};

export default meta;

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.Card {...({} as any)} />;
    },
  }),
};

export const SlotExtra = {
  render: () => ({
    setup() {
      const slots = {
        extra: () => (
          <span data-testid="state-slot-extra-slot">slot:extra</span>
        ),
      };
      return () => (
        <section data-testid="slot-extra">
          <output data-testid="state-slot-extra">slot:extra</output>
          <portExports.Card {...({} as any)}>{slots}</portExports.Card>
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
          <portExports.Card {...({} as any)}>{slots}</portExports.Card>
        </section>
      );
    },
  }),
};
