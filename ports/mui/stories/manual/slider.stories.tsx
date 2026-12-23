import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { Slider } from '../../src';

const meta: Meta = {
  title: 'Manual/Slider',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-slider-story">
        <Slider defaultValue={40} />
        <Slider defaultValue={30} disabled />
      </section>
    ),
  }),
};
