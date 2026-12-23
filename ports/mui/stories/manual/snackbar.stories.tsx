import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import { Snackbar, Button } from '../../src';

const meta: Meta = {
  title: 'Manual/Snackbar',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => {
    const open = ref(false);
    return {
      setup: () => () => (
        <section data-testid="mui-snackbar-story">
          <Button
            variant="contained"
            onClick={() => {
              open.value = true;
            }}
          >
            Show snackbar
          </Button>
          <Snackbar
            open={open.value}
            onUpdate:open={(value: boolean) => {
              open.value = value;
            }}
            autoHideDuration={3000}
            message="Saved successfully"
          />
        </section>
      ),
    };
  },
};
