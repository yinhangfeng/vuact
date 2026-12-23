import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { Fab } from '../../src';

const meta: Meta = {
  title: 'Manual/Fab',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-fab-story">
        <Fab color="primary">+</Fab>
      </section>
    ),
  }),
};
