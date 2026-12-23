import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { DialogContent, Typography } from '../../src';

const meta: Meta = {
  title: 'Manual/DialogContent',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-dialog-content-story">
        <DialogContent>
          <Typography>Dialog content</Typography>
        </DialogContent>
      </section>
    ),
  }),
};
