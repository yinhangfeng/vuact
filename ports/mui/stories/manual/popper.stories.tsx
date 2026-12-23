import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { Popper, Paper } from '../../src';

const meta: Meta = {
  title: 'Manual/Popper',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-popper-story">
        <Popper open>
          <Paper sx={{ p: 2 }}>Popper content</Paper>
        </Popper>
      </section>
    ),
  }),
};
