import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ListItemButton, ListItemText } from '../../src';

const meta: Meta = {
  title: 'Manual/ListItemButton',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-list-item-button-story">
        <ListItemButton>
          <ListItemText primary="List item button" />
        </ListItemButton>
      </section>
    ),
  }),
};
