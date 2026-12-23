import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import { Menu, MenuItem, Button } from '../../src';

const meta: Meta = {
  title: 'Manual/Menu',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => {
    const open = ref(false);
    const anchor = ref<HTMLElement | null>(null);
    return {
      setup: () => () => (
        <section data-testid="mui-menu-story">
          <Button
            variant="contained"
            onClick={(event: any) => {
              anchor.value = event.currentTarget;
              open.value = true;
            }}
          >
            Open menu
          </Button>
          <Menu
            open={open.value}
            anchorEl={anchor.value}
            onUpdate:open={(value: boolean) => {
              open.value = value;
            }}
          >
            <MenuItem
              onClick={() => {
                open.value = false;
              }}
            >
              Profile
            </MenuItem>
            <MenuItem
              onClick={() => {
                open.value = false;
              }}
            >
              My account
            </MenuItem>
            <MenuItem
              onClick={() => {
                open.value = false;
              }}
            >
              Logout
            </MenuItem>
          </Menu>
        </section>
      ),
    };
  },
};
