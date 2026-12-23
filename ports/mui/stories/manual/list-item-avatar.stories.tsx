import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ListItemAvatar, Avatar, ListItemText } from '../../src';

const meta: Meta = {
  title: 'Manual/ListItemAvatar',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-list-item-avatar-story">
        <ListItemAvatar>
          <Avatar>A</Avatar>
        </ListItemAvatar>
        <ListItemText primary="Avatar item" />
      </section>
    ),
  }),
};
