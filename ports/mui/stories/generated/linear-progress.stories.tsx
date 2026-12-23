import type { Meta } from '@storybook/vue3-vite';
import * as portExports from '../../src';

const meta: Meta = {
  title: 'Generated/LinearProgress',
  component: portExports.LinearProgress,
};

export default meta;

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.LinearProgress {...({} as any)} />;
    },
  }),
};
