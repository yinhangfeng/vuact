import type { Meta } from '@storybook/vue3-vite';
import * as portExports from '../../src';

const meta: Meta = {
  title: 'Generated/BorderBeam',
  component: portExports.BorderBeam,
};

export default meta;

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.BorderBeam {...({} as any)} />;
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
          <portExports.BorderBeam {...({} as any)}>
            {slots}
          </portExports.BorderBeam>
        </section>
      );
    },
  }),
};
