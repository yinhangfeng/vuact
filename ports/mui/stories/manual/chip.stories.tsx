import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { Chip } from '../../src';

const meta: Meta = {
  title: 'Manual/Chip',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-chip-story">
        <Chip label="Default" />
        <Chip label="Primary" color="primary" />
      </section>
    ),
  }),
};
