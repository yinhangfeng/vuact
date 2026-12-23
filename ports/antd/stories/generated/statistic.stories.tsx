import type { Meta } from '@storybook/vue3-vite';
import * as portExports from '../../src';

const meta: Meta = {
  title: 'Generated/Statistic',
  component: portExports.Statistic,
};

export default meta;

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.Statistic {...({} as any)} />;
    },
  }),
};
