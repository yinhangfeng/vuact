import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { Stepper, Step, StepLabel, StepContent, Typography } from '../../src';

const meta: Meta = {
  title: 'Manual/StepContent',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-step-content-story">
        <Stepper activeStep={0} orientation="vertical">
          <Step>
            <StepLabel>Step</StepLabel>
            <StepContent>
              <Typography>Step content</Typography>
            </StepContent>
          </Step>
        </Stepper>
      </section>
    ),
  }),
};
