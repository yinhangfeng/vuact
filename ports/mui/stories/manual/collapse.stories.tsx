import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { Collapse, Paper } from '../../src';

const meta: Meta = {
  title: 'Manual/Collapse',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-collapse-story">
        <Collapse in>
          <Paper sx={{ p: 2 }}>Collapse content</Paper>
        </Collapse>
      </section>
    ),
  }),
};
