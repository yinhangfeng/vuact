import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { StepConnector } from '../../src';

const meta: Meta = {
  title: 'Manual/StepConnector',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-step-connector-story">
        <StepConnector />
      </section>
    ),
  }),
};
