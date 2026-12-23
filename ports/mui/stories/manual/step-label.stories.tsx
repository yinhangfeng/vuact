import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { StepLabel } from '../../src';

const meta: Meta = {
  title: 'Manual/StepLabel',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-step-label-story">
        <StepLabel>Step label</StepLabel>
      </section>
    ),
  }),
};
