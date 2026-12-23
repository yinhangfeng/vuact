import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { InputLabel } from '../../src';

const meta: Meta = {
  title: 'Manual/InputLabel',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-input-label-story">
        <InputLabel>Label</InputLabel>
      </section>
    ),
  }),
};
