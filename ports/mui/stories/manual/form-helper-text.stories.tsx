import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { FormHelperText } from '../../src';

const meta: Meta = {
  title: 'Manual/FormHelperText',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-form-helper-text-story">
        <FormHelperText>Please enter a valid value</FormHelperText>
      </section>
    ),
  }),
};
