import type { Meta } from '@storybook/vue3-vite';
import * as portExports from '../../src';

const meta: Meta = {
  title: 'Generated/Skeleton',
  component: portExports.Skeleton,
};

export default meta;

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.Skeleton {...({} as any)} />;
    },
  }),
};
