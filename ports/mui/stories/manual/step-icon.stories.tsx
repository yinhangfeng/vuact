import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { StepIcon } from '../../src';

const meta: Meta = {
  title: 'Manual/StepIcon',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-step-icon-story">
        <StepIcon icon={1} />
      </section>
    ),
  }),
};
