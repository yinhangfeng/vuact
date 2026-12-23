import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { Box } from '../../src';

const meta: Meta = {
  title: 'Manual/Box',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-box-story">
        <Box sx={{ p: 2, bgcolor: 'grey.100' }}>Box content</Box>
      </section>
    ),
  }),
};
