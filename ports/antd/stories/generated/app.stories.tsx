import type { Meta } from '@storybook/vue3-vite';
import * as portExports from '../../src';

const meta: Meta = {
  title: 'Generated/App',
  component: portExports.App,
};

export default meta;

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.App {...({} as any)} />;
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
          <portExports.App {...({} as any)}>{slots}</portExports.App>
        </section>
      );
    },
  }),
};
