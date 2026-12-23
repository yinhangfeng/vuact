import type { Meta } from '@storybook/vue3-vite';
import * as portExports from '../../src';

const meta: Meta = {
  title: 'Generated/Alert',
  component: portExports.Alert,
};

export default meta;

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.Alert {...({} as any)} />;
    },
  }),
};

export const SlotAction = {
  render: () => ({
    setup() {
      const slots = {
        action: () => (
          <span data-testid="state-slot-action-slot">slot:action</span>
        ),
      };
      return () => (
        <section data-testid="slot-action">
          <output data-testid="state-slot-action">slot:action</output>
          <portExports.Alert {...({} as any)}>{slots}</portExports.Alert>
        </section>
      );
    },
  }),
};
