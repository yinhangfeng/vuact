import type { Meta } from '@storybook/vue3-vite';
import * as portExports from '../../src';

const meta: Meta = {
  title: 'Generated/Splitter',
  component: portExports.Splitter,
};

export default meta;

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.Splitter {...({} as any)} />;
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
          <portExports.Splitter {...({} as any)}>{slots}</portExports.Splitter>
        </section>
      );
    },
  }),
};

export const NamespaceSplitterPanel = {
  render: () => ({
    setup() {
      const namespaceValue = 'Splitter.Panel'
        .split('.')
        .reduce(
          (current, key) => current?.[key],
          portExports as Record<string, any>
        );
      const directValue = (portExports as Record<string, any>)['SplitterPanel'];
      return () => (
        <section data-testid="namespace-splitter-panel">
          <output data-testid="state-namespace-splitter-panel">
            {String(namespaceValue === directValue)}
          </output>
          <portExports.Splitter {...({} as any)} />
        </section>
      );
    },
  }),
};
