import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { FilledInput } from '../../src';

const meta: Meta = {
  title: 'Manual/FilledInput',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-filled-input-story">
        <FilledInput defaultValue="Filled value" />
      </section>
    ),
  }),
};
