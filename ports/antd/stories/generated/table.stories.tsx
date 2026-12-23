import type { Meta } from '@storybook/vue3-vite';
import * as portExports from '../../src';

const meta: Meta = {
  title: 'Generated/Table',
  component: portExports.Table,
};

export default meta;

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.Table {...({} as any)} />;
    },
  }),
};
