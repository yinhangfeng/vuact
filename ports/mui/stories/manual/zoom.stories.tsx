import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { Zoom, Paper } from '../../src';

const meta: Meta = {
  title: 'Manual/Zoom',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-zoom-story">
        <Zoom in>
          <Paper sx={{ p: 2 }}>Zoom content</Paper>
        </Zoom>
      </section>
    ),
  }),
};
