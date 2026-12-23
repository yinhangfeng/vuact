import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { Stepper, Step, StepLabel } from '../../src';

const meta: Meta = {
  title: 'Manual/Step',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-step-story">
        <Stepper activeStep={0}>
          <Step>
            <StepLabel>Step one</StepLabel>
          </Step>
          <Step>
            <StepLabel>Step two</StepLabel>
          </Step>
        </Stepper>
      </section>
    ),
  }),
};
