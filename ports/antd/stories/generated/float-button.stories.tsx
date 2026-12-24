import type { Meta } from '@storybook/vue3-vite';
import * as portExports from '../../src';

const meta: Meta = {
  title: 'Generated/FloatButton',
  component: portExports.FloatButton,
};

export default meta;

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.FloatButton {...({} as any)} />;
    },
  }),
};

export const SlotIcon = {
  render: () => ({
    setup() {
      const slots = {
        icon: () => <span data-testid="state-slot-icon-slot">slot:icon</span>,
      };
      return () => (
        <section data-testid="slot-icon">
          <output data-testid="state-slot-icon">slot:icon</output>
          <portExports.FloatButton {...({} as any)}>
            {slots}
          </portExports.FloatButton>
        </section>
      );
    },
  }),
};

export const NamespaceFloatButtonBackTop = {
  render: () => ({
    setup() {
      const directValue = (portExports as Record<string, any>)[
        'FloatButtonBackTop'
      ];
      return () => (
        <section data-testid="namespace-floatbutton-backtop">
          <output data-testid="state-namespace-floatbutton-backtop">
            {String(
              typeof directValue === 'object' ||
                typeof directValue === 'function'
            )}
          </output>
          <portExports.FloatButton {...({} as any)} />
        </section>
      );
    },
  }),
};
