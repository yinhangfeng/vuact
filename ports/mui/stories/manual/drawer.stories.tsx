import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import { Drawer, Button, Box, Typography } from '../../src';

const meta: Meta = {
  title: 'Manual/Drawer',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => {
    const open = ref(false);
    return {
      setup: () => () => (
        <section data-testid="mui-drawer-story">
          <Button
            variant="contained"
            onClick={() => {
              open.value = true;
            }}
          >
            Open Drawer
          </Button>
          <Drawer
            open={open.value}
            onUpdate:open={(value: boolean) => {
              open.value = value;
            }}
          >
            <Box sx={{ width: 240, p: 2 }}>
              <Typography variant="h6">Drawer</Typography>
              <Typography>Drawer content</Typography>
            </Box>
          </Drawer>
        </section>
      ),
    };
  },
};
