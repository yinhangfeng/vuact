import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { Table, TableFooter, TableRow, TableCell } from '../../src';

const meta: Meta = {
  title: 'Manual/TableFooter',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-table-footer-story">
        <Table>
          <TableFooter>
            <TableRow>
              <TableCell>Footer</TableCell>
            </TableRow>
          </TableFooter>
        </Table>
      </section>
    ),
  }),
};
