import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { Skeleton } from '../../src';

const meta: Meta = {
  title: 'Manual/Skeleton',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-skeleton-story">
        <Skeleton variant="text" width={160} />
        <Skeleton variant="rectangular" height={60} />
      </section>
    ),
  }),
};
