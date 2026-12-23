import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Button,
} from '../../src';

const meta: Meta = {
  title: 'Manual/Dialog',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => {
    const open = ref(false);
    return {
      setup: () => () => (
        <section data-testid="mui-dialog-story">
          <Button
            variant="contained"
            onClick={() => {
              open.value = true;
            }}
          >
            Open dialog
          </Button>
          <Dialog
            open={open.value}
            onUpdate:open={(value: boolean) => {
              open.value = value;
            }}
          >
            <DialogTitle>Dialog title</DialogTitle>
            <DialogContent>
              <DialogContentText>
                Dialog content text for the official docs example.
              </DialogContentText>
            </DialogContent>
            <DialogActions>
              <Button
                onClick={() => {
                  open.value = false;
                }}
              >
                Cancel
              </Button>
              <Button
                variant="contained"
                onClick={() => {
                  open.value = false;
                }}
              >
                OK
              </Button>
            </DialogActions>
          </Dialog>
        </section>
      ),
    };
  },
};
