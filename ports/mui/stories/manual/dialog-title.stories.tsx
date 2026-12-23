import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { DialogTitle } from '../../src';

const meta: Meta = {
  title: 'Manual/DialogTitle',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-dialog-title-story">
        <DialogTitle>Dialog title</DialogTitle>
      </section>
    ),
  }),
};
