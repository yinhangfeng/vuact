import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { Stepper, Step, StepLabel } from '../../src';

const meta: Meta = {
  title: 'Manual/Stepper',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-stepper-story">
        <Stepper activeStep={1}>
          <Step>
            <StepLabel>One</StepLabel>
          </Step>
          <Step>
            <StepLabel>Two</StepLabel>
          </Step>
          <Step>
            <StepLabel>Three</StepLabel>
          </Step>
        </Stepper>
      </section>
    ),
  }),
};
