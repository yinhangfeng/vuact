// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import {
  Box,
  Button,
  Paper,
  Step,
  StepContent,
  StepLabel,
  Stepper,
  Typography,
} from '../../../src';
import { vueElementRef } from '../../support/mui-support';

const steps = [
  {
    label: 'Select campaign settings',
    description: `For each ad campaign that you create, you can control how much
              you're willing to spend on clicks and conversions, which networks
              and geographical locations you want your ads to show on, and more.`,
  },
  {
    label: 'Create an ad group',
    description:
      'An ad group contains one or more ads which target a shared set of keywords.',
  },
  {
    label: 'Create an ad',
    description: `Try out different ad text to see what brings in the most customers,
              and learn how to enhance your ads using features like ad extensions.
              If you run into any problems with your ads, find out how to tell if
              they're running and how to resolve approval issues.`,
  },
];

const Demo = r2v(
  function VerticalLinearStepper() {
    const [activeStep, setActiveStep] = React.useState(0);

    const handleNext = () => {
      setActiveStep((prevActiveStep) => prevActiveStep + 1);
    };

    const handleBack = () => {
      setActiveStep((prevActiveStep) => prevActiveStep - 1);
    };

    const handleReset = () => {
      setActiveStep(0);
    };

    const previousActiveStepRef = React.useRef(activeStep);
    const continueButtonRef = React.useRef<HTMLButtonElement>(null);
    const backButtonRef = React.useRef<HTMLButtonElement>(null);
    const resetButtonRef = React.useRef<HTMLButtonElement>(null);

    // Manage focus when the active step changes.
    React.useEffect(() => {
      const previousActiveStep = previousActiveStepRef.current;
      previousActiveStepRef.current = activeStep;

      // The step didn't change, for example on mount. Leave the focus where it is.
      if (previousActiveStep === activeStep) {
        return;
      }

      // If the user is going forward.
      if (previousActiveStep < activeStep) {
        if (activeStep === steps.length) {
          // If the user has completed all steps and hits "Finish", focus the "Reset" button.
          resetButtonRef.current!.focus();
        } else {
          // Focus the "Continue" button otherwise.
          continueButtonRef.current!.focus();
        }
        return;
      }
      // Otherwise, the user is going back.

      if (activeStep === 0) {
        // If the user hit "Back" on the second step, or hit "Reset", focus the "Continue" button.
        continueButtonRef.current!.focus();
        return;
      }

      // Focus the "Back" button otherwise.
      backButtonRef.current!.focus();
    }, [activeStep]);

    return (
      <Box sx={{ maxWidth: 400 }}>
        <Stepper activeStep={activeStep} orientation="vertical">
          {steps.map((step, index) => (
            <Step key={step.label}>
              <StepLabel
                optional={
                  index === steps.length - 1 ? (
                    <Typography variant="caption">Last step</Typography>
                  ) : null
                }
              >
                {step.label}
              </StepLabel>
              <StepContent>
                <Typography>{step.description}</Typography>
                <Box sx={{ mb: 2 }}>
                  <Button
                    variant="contained"
                    onClick={handleNext}
                    sx={{ mt: 1, mr: 1 }}
                    ref={vueElementRef(continueButtonRef)}
                  >
                    {index === steps.length - 1 ? 'Finish' : 'Continue'}
                  </Button>
                  {index !== 0 && (
                    <Button
                      onClick={handleBack}
                      sx={{ mt: 1, mr: 1 }}
                      ref={vueElementRef(backButtonRef)}
                    >
                      Back
                    </Button>
                  )}
                </Box>
              </StepContent>
            </Step>
          ))}
        </Stepper>
        {activeStep === steps.length && (
          <Paper square elevation={0} sx={{ p: 3 }}>
            <Typography>All steps completed - you&apos;re finished</Typography>
            <Button
              onClick={handleReset}
              sx={{ mt: 1, mr: 1 }}
              ref={vueElementRef(resetButtonRef)}
            >
              Reset
            </Button>
          </Paper>
        )}
      </Box>
    );
  } as any,
  {
    slotsTransformConfig: {
      default: { transformVNode: true, unwrapSingle: true },
    },
  }
);

const meta = {
  title: 'Components/Navigation/Stepper',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Steppers convey progress through numbered steps. It provides a wizard-like workflow.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const VerticalLinearStepper: Story = {
  name: 'Vertical Linear Stepper',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
