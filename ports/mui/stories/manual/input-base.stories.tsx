import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { InputBase } from '../../src';

const meta: Meta = {
  title: 'Manual/InputBase',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-input-base-story">
        <InputBase
          defaultValue="Base value"
          sx={{ border: '1px solid #ccc', p: 1 }}
        />
      </section>
    ),
  }),
};
