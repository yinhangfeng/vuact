import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { Backdrop, Box } from '../../src';

const meta: Meta = {
  title: 'Manual/Backdrop',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-backdrop-story">
        <Box sx={{ position: 'relative', height: 120 }}>
          <Backdrop open sx={{ position: 'absolute', color: '#fff' }}>
            Backdrop
          </Backdrop>
        </Box>
      </section>
    ),
  }),
};
