import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { Slide, Paper } from '../../src';

const meta: Meta = {
  title: 'Manual/Slide',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-slide-story">
        <Slide in direction="up">
          <Paper sx={{ p: 2 }}>Slide content</Paper>
        </Slide>
      </section>
    ),
  }),
};
