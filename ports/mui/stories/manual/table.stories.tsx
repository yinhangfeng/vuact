import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { Table, TableBody, TableRow, TableCell } from '../../src';

const meta: Meta = {
  title: 'Manual/Table',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-table-story">
        <Table>
          <TableBody>
            <TableRow>
              <TableCell>Cell 1</TableCell>
              <TableCell>Cell 2</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </section>
    ),
  }),
};
