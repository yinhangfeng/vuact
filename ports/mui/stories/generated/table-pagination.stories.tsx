import type { Meta } from '@storybook/vue3-vite';
import * as portExports from '../../src';

const meta: Meta = {
  title: 'Generated/TablePagination',
  component: portExports.TablePagination,
};

export default meta;

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.TablePagination {...({} as any)} />;
    },
  }),
};
