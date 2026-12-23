import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { Rating } from '../../src';

const meta: Meta = {
  title: 'Manual/Rating',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-rating-story">
        <Rating defaultValue={3} />
      </section>
    ),
  }),
};
