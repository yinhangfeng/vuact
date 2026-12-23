import type { Meta, StoryObj } from '@storybook/vue3-vite';
import {
  TableContainer,
  Paper,
  Table,
  TableBody,
  TableRow,
  TableCell,
} from '../../src';

const meta: Meta = {
  title: 'Manual/TableContainer',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-table-container-story">
        <TableContainer>
          <Table>
            <TableBody>
              <TableRow>
                <TableCell>Cell</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </TableContainer>
      </section>
    ),
  }),
};
