import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { Fade, Paper } from '../../src';

const meta: Meta = {
  title: 'Manual/Fade',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-fade-story">
        <Fade in>
          <Paper sx={{ p: 2 }}>Fade content</Paper>
        </Fade>
      </section>
    ),
  }),
};
