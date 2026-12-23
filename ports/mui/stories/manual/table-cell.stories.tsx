import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { TableCell } from '../../src';

const meta: Meta = {
  title: 'Manual/TableCell',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-table-cell-story">
        <TableCell>Cell content</TableCell>
      </section>
    ),
  }),
};
