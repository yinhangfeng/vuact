import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { DialogActions, Button } from '../../src';

const meta: Meta = {
  title: 'Manual/DialogActions',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-dialog-actions-story">
        <DialogActions>
          <Button>Cancel</Button>
          <Button>OK</Button>
        </DialogActions>
      </section>
    ),
  }),
};
