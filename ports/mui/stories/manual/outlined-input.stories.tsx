import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { OutlinedInput } from '../../src';

const meta: Meta = {
  title: 'Manual/OutlinedInput',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-outlined-input-story">
        <OutlinedInput defaultValue="Outlined value" />
      </section>
    ),
  }),
};
