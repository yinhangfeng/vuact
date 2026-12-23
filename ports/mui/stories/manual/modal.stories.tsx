import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import { Modal, Button, Box, Typography } from '../../src';

const meta: Meta = {
  title: 'Manual/Modal',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => {
    const open = ref(false);
    return {
      setup: () => () => (
        <section data-testid="mui-modal-story">
          <Button
            variant="contained"
            onClick={() => {
              open.value = true;
            }}
          >
            Open Modal
          </Button>
          <Modal
            open={open.value}
            onUpdate:open={(value: boolean) => {
              open.value = value;
            }}
          >
            <Box
              sx={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                bgcolor: 'background.paper',
                p: 4,
                borderRadius: 1,
              }}
            >
              <Typography>Modal content</Typography>
            </Box>
          </Modal>
        </section>
      ),
    };
  },
};
