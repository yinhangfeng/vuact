import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { Paper } from '../../src';

const meta: Meta = {
  title: 'Manual/Paper',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-paper-story">
        <Paper elevation={2} sx={{ p: 2 }}>
          Paper content
        </Paper>
      </section>
    ),
  }),
};
