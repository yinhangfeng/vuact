import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { TablePaginationActions } from '../../src';

const meta: Meta = {
  title: 'Manual/TablePaginationActions',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-table-pagination-actions-story">
        <TablePaginationActions
          count={20}
          page={0}
          rowsPerPage={5}
          onPageChange={() => {}}
          getItemAriaLabel={() => ''}
        />
      </section>
    ),
  }),
};
