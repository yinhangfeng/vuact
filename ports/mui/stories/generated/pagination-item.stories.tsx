import type { Meta } from '@storybook/vue3-vite';
import * as portExports from '../../src';

const meta: Meta = {
  title: 'Generated/PaginationItem',
  component: portExports.PaginationItem,
};

export default meta;

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.PaginationItem {...({} as any)} />;
    },
  }),
};
