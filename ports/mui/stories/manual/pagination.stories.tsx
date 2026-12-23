import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { Pagination } from '../../src';

const meta: Meta = {
  title: 'Manual/Pagination',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-pagination-story">
        <Pagination count={10} />
      </section>
    ),
  }),
};
