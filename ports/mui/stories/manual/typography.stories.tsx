import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { Typography } from '../../src';

const meta: Meta = {
  title: 'Manual/Typography',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-typography-story">
        <Typography variant="h6">Typography</Typography>
        <Typography color="text.secondary">Body text</Typography>
      </section>
    ),
  }),
};
