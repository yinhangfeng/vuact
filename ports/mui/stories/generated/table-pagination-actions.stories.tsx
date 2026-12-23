import type { Meta } from '@storybook/vue3-vite';
import * as portExports from '../../src';

const meta: Meta = {
  title: 'Generated/TablePaginationActions',
  component: portExports.TablePaginationActions,
};

export default meta;

export const Smoke = {
  render: () => ({
    setup() {
      return () => (
        <portExports.TablePaginationActions
          {...({
            count: 10,
            page: 0,
            rowsPerPage: 5,
            onPageChange: () => {},
            getItemAriaLabel: () => '',
          } as any)}
        />
      );
    },
  }),
};
