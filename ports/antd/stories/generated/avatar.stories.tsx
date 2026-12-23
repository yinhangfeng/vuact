import type { Meta } from '@storybook/vue3-vite';
import * as portExports from '../../src';

const meta: Meta = {
  title: 'Generated/Avatar',
  component: portExports.Avatar,
};

export default meta;

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.Avatar {...({} as any)} />;
    },
  }),
};

export const NamespaceAvatarGroup = {
  render: () => ({
    setup() {
      const namespaceValue = 'Avatar.Group'
        .split('.')
        .reduce(
          (current, key) => current?.[key],
          portExports as Record<string, any>
        );
      const directValue = (portExports as Record<string, any>)['AvatarGroup'];
      return () => (
        <section data-testid="namespace-avatar-group">
          <output data-testid="state-namespace-avatar-group">
            {String(namespaceValue === directValue)}
          </output>
          <portExports.Avatar {...({} as any)} />
        </section>
      );
    },
  }),
};
