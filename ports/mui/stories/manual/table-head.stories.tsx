import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { Table, TableHead, TableRow, TableCell } from '../../src';

const meta: Meta = {
  title: 'Manual/TableHead',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-table-head-story">
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Header</TableCell>
            </TableRow>
          </TableHead>
        </Table>
      </section>
    ),
  }),
};
