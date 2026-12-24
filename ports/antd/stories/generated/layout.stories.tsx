import type { Meta } from '@storybook/vue3-vite';
import * as portExports from '../../src';

const meta: Meta = {
  title: 'Generated/Layout',
  component: portExports.Layout,
};

export default meta;

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.Layout {...({} as any)} />;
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
          <portExports.Layout {...({} as any)}>{slots}</portExports.Layout>
        </section>
      );
    },
  }),
};

export const NamespaceLayoutSider = {
  render: () => ({
    setup() {
      const directValue = (portExports as Record<string, any>)['LayoutSider'];
      return () => (
        <section data-testid="namespace-layout-sider">
          <output data-testid="state-namespace-layout-sider">
            {String(
              typeof directValue === 'object' ||
                typeof directValue === 'function'
            )}
          </output>
          <portExports.Layout {...({} as any)} />
        </section>
      );
    },
  }),
};

export const NamespaceLayoutHeader = {
  render: () => ({
    setup() {
      const directValue = (portExports as Record<string, any>)['LayoutHeader'];
      return () => (
        <section data-testid="namespace-layout-header">
          <output data-testid="state-namespace-layout-header">
            {String(
              typeof directValue === 'object' ||
                typeof directValue === 'function'
            )}
          </output>
          <portExports.Layout {...({} as any)} />
        </section>
      );
    },
  }),
};

export const NamespaceLayoutContent = {
  render: () => ({
    setup() {
      const directValue = (portExports as Record<string, any>)['LayoutContent'];
      return () => (
        <section data-testid="namespace-layout-content">
          <output data-testid="state-namespace-layout-content">
            {String(
              typeof directValue === 'object' ||
                typeof directValue === 'function'
            )}
          </output>
          <portExports.Layout {...({} as any)} />
        </section>
      );
    },
  }),
};

export const NamespaceLayoutFooter = {
  render: () => ({
    setup() {
      const directValue = (portExports as Record<string, any>)['LayoutFooter'];
      return () => (
        <section data-testid="namespace-layout-footer">
          <output data-testid="state-namespace-layout-footer">
            {String(
              typeof directValue === 'object' ||
                typeof directValue === 'function'
            )}
          </output>
          <portExports.Layout {...({} as any)} />
        </section>
      );
    },
  }),
};
