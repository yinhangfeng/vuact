import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { Stack, Chip } from '../../src';

const meta: Meta = {
  title: 'Manual/Stack',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-stack-story">
        <Stack direction="row" spacing={2}>
          <Chip label="One" />
          <Chip label="Two" />
        </Stack>
      </section>
    ),
  }),
};
