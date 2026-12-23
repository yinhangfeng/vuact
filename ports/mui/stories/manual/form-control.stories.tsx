import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { FormControl, InputLabel, Input } from '../../src';

const meta: Meta = {
  title: 'Manual/FormControl',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-form-control-story">
        <FormControl>
          <InputLabel htmlFor="name">Name</InputLabel>
          <Input id="name" defaultValue="Hello" />
        </FormControl>
      </section>
    ),
  }),
};
