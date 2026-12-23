import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { DialogContentText } from '../../src';

const meta: Meta = {
  title: 'Manual/DialogContentText',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-dialog-content-text-story">
        <DialogContentText>Dialog content text</DialogContentText>
      </section>
    ),
  }),
};
