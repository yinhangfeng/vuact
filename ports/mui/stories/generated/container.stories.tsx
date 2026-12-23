import type { Meta } from '@storybook/vue3-vite';
import * as portExports from '../../src';

const meta: Meta = {
  title: 'Generated/Container',
  component: portExports.Container,
};

export default meta;

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.Container {...({} as any)} />;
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
          <portExports.Container {...({} as any)}>
            {slots}
          </portExports.Container>
        </section>
      );
    },
  }),
};
