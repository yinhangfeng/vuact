import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { Tooltip, Button } from '../../src';

const meta: Meta = {
  title: 'Manual/Tooltip',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-tooltip-story">
        <Tooltip title="Tooltip title">
          <Button>Hover me</Button>
        </Tooltip>
      </section>
    ),
  }),
};
