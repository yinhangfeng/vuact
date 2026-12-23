import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ListItemText } from '../../src';

const meta: Meta = {
  title: 'Manual/ListItemText',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-list-item-text-story">
        <ListItemText primary="Primary text" secondary="Secondary text" />
      </section>
    ),
  }),
};
