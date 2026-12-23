import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { Input } from '../../src';

const meta: Meta = {
  title: 'Manual/Input',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-input-story">
        <Input defaultValue="Input value" />
      </section>
    ),
  }),
};
