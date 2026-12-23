import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { PaginationItem } from '../../src';

const meta: Meta = {
  title: 'Manual/PaginationItem',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-pagination-item-story">
        <PaginationItem page={1} />
      </section>
    ),
  }),
};
