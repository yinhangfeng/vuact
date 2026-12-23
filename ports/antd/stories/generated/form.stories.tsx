import type { Meta } from '@storybook/vue3-vite';
import * as portExports from '../../src';

const meta: Meta = {
  title: 'Generated/Form',
  component: portExports.Form,
};

export default meta;

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.Form {...({} as any)} />;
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
          <portExports.Form {...({} as any)}>{slots}</portExports.Form>
        </section>
      );
    },
  }),
};
