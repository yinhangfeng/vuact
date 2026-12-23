import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { MenuList, MenuItem } from '../../src';

const meta: Meta = {
  title: 'Manual/MenuList',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-menu-list-story">
        <MenuList>
          <MenuItem>Profile</MenuItem>
          <MenuItem>My account</MenuItem>
          <MenuItem>Logout</MenuItem>
        </MenuList>
      </section>
    ),
  }),
};
