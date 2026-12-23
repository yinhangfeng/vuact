import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { LinearProgress } from '../../src';

const meta: Meta = {
  title: 'Manual/LinearProgress',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-linear-progress-story">
        <LinearProgress />
        <LinearProgress variant="determinate" value={40} />
      </section>
    ),
  }),
};
