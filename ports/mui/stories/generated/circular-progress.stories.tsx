import type { Meta } from '@storybook/vue3-vite';
import * as portExports from '../../src';

const meta: Meta = {
  title: 'Generated/CircularProgress',
  component: portExports.CircularProgress,
};

export default meta;

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.CircularProgress {...({} as any)} />;
    },
  }),
};
