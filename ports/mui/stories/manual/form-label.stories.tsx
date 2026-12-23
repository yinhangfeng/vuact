import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { FormLabel } from '../../src';

const meta: Meta = {
  title: 'Manual/FormLabel',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-form-label-story">
        <FormLabel>Form label</FormLabel>
      </section>
    ),
  }),
};
