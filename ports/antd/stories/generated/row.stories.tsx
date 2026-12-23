import type { Meta } from '@storybook/vue3-vite';
import * as portExports from '../../src';

const meta: Meta = {
  title: 'Generated/Row',
  component: portExports.Row,
};

export default meta;

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.Row {...({} as any)} />;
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
          <portExports.Row {...({} as any)}>{slots}</portExports.Row>
        </section>
      );
    },
  }),
};
