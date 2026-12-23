import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { Radio } from '../../src';

const meta: Meta = {
  title: 'Manual/Radio',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-radio-story">
        <Radio defaultChecked />
        <Radio />
      </section>
    ),
  }),
};
