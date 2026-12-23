import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { AppBar, Toolbar, Typography } from '../../src';

const meta: Meta = {
  title: 'Manual/AppBar',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-app-bar-story">
        <AppBar position="static">
          <Toolbar>
            <Typography variant="h6">Title</Typography>
          </Toolbar>
        </AppBar>
      </section>
    ),
  }),
};
