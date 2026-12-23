import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { Toolbar, Typography } from '../../src';

const meta: Meta = {
  title: 'Manual/Toolbar',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-toolbar-story">
        <Toolbar sx={{ bgcolor: 'grey.100' }}>
          <Typography>Toolbar</Typography>
        </Toolbar>
      </section>
    ),
  }),
};
