import type { Meta } from '@storybook/vue3-vite';
import * as portExports from '../../src';

const meta: Meta = {
  title: 'Generated/Skeleton',
  component: portExports.Skeleton,
};

export default meta;

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.Skeleton {...({} as any)} />;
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
          <portExports.Skeleton {...({} as any)}>{slots}</portExports.Skeleton>
        </section>
      );
    },
  }),
};
