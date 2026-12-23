import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { List, ListItem, ListItemButton, ListItemText } from '../../src';

const meta: Meta = {
  title: 'Manual/List',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-list-story">
        <List>
          <ListItem>
            <ListItemButton>
              <ListItemText primary="Item one" />
            </ListItemButton>
          </ListItem>
          <ListItem>
            <ListItemButton>
              <ListItemText primary="Item two" />
            </ListItemButton>
          </ListItem>
        </List>
      </section>
    ),
  }),
};
