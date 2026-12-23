import type { Meta, StoryObj } from '@storybook/vue3-vite';
import {
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableSortLabel,
} from '../../src';

const meta: Meta = {
  title: 'Manual/TableSortLabel',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-table-sort-label-story">
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>
                <TableSortLabel active direction="asc">
                  Name
                </TableSortLabel>
              </TableCell>
            </TableRow>
          </TableHead>
        </Table>
      </section>
    ),
  }),
};
