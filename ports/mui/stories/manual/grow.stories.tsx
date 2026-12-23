import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { Grow, Paper } from '../../src';

const meta: Meta = {
  title: 'Manual/Grow',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-grow-story">
        <Grow in>
          <Paper sx={{ p: 2 }}>Grow content</Paper>
        </Grow>
      </section>
    ),
  }),
};
