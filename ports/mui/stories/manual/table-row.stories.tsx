import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { Table, TableBody, TableRow, TableCell } from '../../src';

const meta: Meta = {
  title: 'Manual/TableRow',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-table-row-story">
        <Table>
          <TableBody>
            <TableRow>
              <TableCell>Row cell</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </section>
    ),
  }),
};
