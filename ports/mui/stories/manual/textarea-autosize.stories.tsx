import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { TextareaAutosize } from '../../src';

const meta: Meta = {
  title: 'Manual/TextareaAutosize',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-textarea-autosize-story">
        <TextareaAutosize minRows={3} defaultValue="Autosize textarea" />
      </section>
    ),
  }),
};
