import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { CircularProgress } from '../../src';

const meta: Meta = {
  title: 'Manual/CircularProgress',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-circular-progress-story">
        <CircularProgress />
        <CircularProgress variant="determinate" value={60} />
      </section>
    ),
  }),
};
