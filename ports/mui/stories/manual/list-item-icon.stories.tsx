import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ListItemIcon, Icon } from '../../src';

const meta: Meta = {
  title: 'Manual/ListItemIcon',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-list-item-icon-story">
        <ListItemIcon>
          <Icon>inbox</Icon>
        </ListItemIcon>
      </section>
    ),
  }),
};
