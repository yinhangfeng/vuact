import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ListItem, ListItemText } from '../../src';

const meta: Meta = {
  title: 'Manual/ListItem',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-list-item-story">
        <ListItem>
          <ListItemText primary="List item" />
        </ListItem>
      </section>
    ),
  }),
};
