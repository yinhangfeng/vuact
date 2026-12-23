import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { TextField } from '../../src';

const meta: Meta = {
  title: 'Manual/TextField',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-text-field-story">
        <TextField label="Name" defaultValue="Hello" />
        <TextField label="Outlined" variant="outlined" />
      </section>
    ),
  }),
};
