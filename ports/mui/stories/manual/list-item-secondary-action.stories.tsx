import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { vNodeToElement } from 'vuact';
import {
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Icon,
} from '../../src';

const meta: Meta = {
  title: 'Manual/ListItemSecondaryAction',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-list-item-secondary-action-story">
        <ListItem
          secondaryAction={vNodeToElement(
            <ListItemSecondaryAction>
              <IconButton>
                <Icon>delete</Icon>
              </IconButton>
            </ListItemSecondaryAction>
          )}
        >
          <ListItemText primary="Item" />
        </ListItem>
      </section>
    ),
  }),
};
