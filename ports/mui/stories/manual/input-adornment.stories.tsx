import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { vNodeToElement } from 'vuact';
import { InputAdornment, Input } from '../../src';

const meta: Meta = {
  title: 'Manual/InputAdornment',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-input-adornment-story">
        <Input
          startAdornment={vNodeToElement(
            <InputAdornment position="start">$</InputAdornment>
          )}
          defaultValue="10"
        />
      </section>
    ),
  }),
};
