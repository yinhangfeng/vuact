import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { MenuItem, MenuList } from '../../src';

const meta: Meta = {
  title: 'Manual/MenuItem',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-menu-item-story">
        <MenuList>
          <MenuItem>Menu item</MenuItem>
        </MenuList>
      </section>
    ),
  }),
};
