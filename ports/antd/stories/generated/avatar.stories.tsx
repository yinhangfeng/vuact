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
      const directValue = (portExports as Record<string, any>)['AvatarGroup'];
      return () => (
        <section data-testid="namespace-avatar-group">
          <output data-testid="state-namespace-avatar-group">
            {String(
              typeof directValue === 'object' ||
                typeof directValue === 'function'
            )}
          </output>
          <portExports.Avatar {...({} as any)} />
        </section>
      );
    },
  }),
};
