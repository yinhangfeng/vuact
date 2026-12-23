import type { Meta } from '@storybook/vue3-vite';
import * as portExports from '../../src';

const meta: Meta = {
  title: 'Generated/Tab',
  component: portExports.Tab,
};

export default meta;

export const Smoke = {
  render: () => ({
    setup() {
      return () => (
        <portExports.Tabs>
          <portExports.Tab {...({ label: 'Tab', value: 0 } as any)} />
        </portExports.Tabs>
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
          <portExports.Tab {...({ label: 'Tab', value: 0 } as any)}>
            {slots}
          </portExports.Tab>
        </section>
      );
    },
  }),
};
