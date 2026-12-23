import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { Stepper, Step, StepButton } from '../../src';

const meta: Meta = {
  title: 'Manual/StepButton',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-step-button-story">
        <Stepper activeStep={0}>
          <Step>
            <StepButton>Step button</StepButton>
          </Step>
        </Stepper>
      </section>
    ),
  }),
};
