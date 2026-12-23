import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { Divider } from '../../src';

const meta: Meta = {
  title: 'Manual/Divider',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-divider-story">
        <Divider />
        <Divider variant="middle" />
      </section>
    ),
  }),
};
