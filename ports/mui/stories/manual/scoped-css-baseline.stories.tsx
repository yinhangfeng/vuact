import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ScopedCssBaseline, Box } from '../../src';

const meta: Meta = {
  title: 'Manual/ScopedCssBaseline',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-scoped-css-baseline-story">
        <ScopedCssBaseline>
          <Box sx={{ p: 1 }}>Scoped baseline</Box>
        </ScopedCssBaseline>
      </section>
    ),
  }),
};
