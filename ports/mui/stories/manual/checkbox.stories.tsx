import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { Checkbox } from '../../src';

const meta: Meta = {
  title: 'Manual/Checkbox',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-checkbox-story">
        <Checkbox defaultChecked />
        <Checkbox />
      </section>
    ),
  }),
};
