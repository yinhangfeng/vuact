import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import { Popover, Button, Typography } from '../../src';

const meta: Meta = {
  title: 'Manual/Popover',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => {
    const open = ref(false);
    const anchor = ref<HTMLElement | null>(null);
    return {
      setup: () => () => (
        <section data-testid="mui-popover-story">
          <Button
            variant="contained"
            onClick={(event: any) => {
              anchor.value = event.currentTarget;
              open.value = true;
            }}
          >
            Open popover
          </Button>
          <Popover
            open={open.value}
            anchorEl={anchor.value}
            onUpdate:open={(value: boolean) => {
              open.value = value;
            }}
          >
            <Typography sx={{ p: 2 }}>Popover content</Typography>
          </Popover>
        </section>
      ),
    };
  },
};
