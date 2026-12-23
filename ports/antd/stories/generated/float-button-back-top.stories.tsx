import type { Meta } from '@storybook/vue3-vite';
import * as portExports from '../../src';

const meta: Meta = {
  title: 'Generated/FloatButtonBackTop',
  component: portExports.FloatButtonBackTop,
};

export default meta;

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.FloatButtonBackTop {...({} as any)} />;
    },
  }),
};
