import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import { SwipeableDrawer, Button, Box, Typography } from '../../src';

const meta: Meta = {
  title: 'Manual/Swipeabledrawer',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => {
    const open = ref(false);
    return {
      setup: () => () => (
        <section data-testid="mui-swipeabledrawer-story">
          <Button
            variant="contained"
            onClick={() => {
              open.value = true;
            }}
          >
            Open SwipeableDrawer
          </Button>
          <SwipeableDrawer
            open={open.value}
            onUpdate:open={(value: boolean) => {
              open.value = value;
            }}
            onOpen={() => {}}
          >
            <Box sx={{ width: 240, p: 2 }}>
              <Typography variant="h6">Swipeable drawer</Typography>
            </Box>
          </SwipeableDrawer>
        </section>
      ),
    };
  },
};
