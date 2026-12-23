import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import {
  TablePagination,
  Table,
  TableBody,
  TableRow,
  TableCell,
  Paper,
} from '../../src';

const meta: Meta = {
  title: 'Manual/TablePagination',
};

export default meta;

type Story = StoryObj;

const rows = Array.from({ length: 13 }, (_, index) => ({
  id: index,
  name: `Row ${index + 1}`,
}));

export const Basic: Story = {
  render: () => {
    const page = ref(0);
    const rowsPerPage = ref(5);
    return {
      setup: () => () => (
        <section data-testid="mui-table-pagination-story">
          <Paper>
            <Table>
              <TableBody>
                {rows
                  .slice(
                    page.value * rowsPerPage.value,
                    page.value * rowsPerPage.value + rowsPerPage.value
                  )
                  .map((row) => (
                    <TableRow key={row.id}>
                      <TableCell>{row.name}</TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
            <TablePagination
              count={rows.length}
              page={page.value}
              rowsPerPage={rowsPerPage.value}
              onPageChange={(_event: any, next: number) => {
                page.value = next;
              }}
              onRowsPerPageChange={(event: any) => {
                rowsPerPage.value = Number(event.target.value);
                page.value = 0;
              }}
            />
          </Paper>
        </section>
      ),
    };
  },
};
