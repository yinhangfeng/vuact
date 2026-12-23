// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Button, MobileStepper, useTheme } from '../../../src';
import { vueElementRef } from '../../support/mui-support';
import {
  KeyboardArrowLeftIcon as KeyboardArrowLeft,
  KeyboardArrowRightIcon as KeyboardArrowRight,
} from '../../support/mui-icons';

const steps = 6;

const Demo = r2v(
  function DotsMobileStepper() {
    const theme = useTheme();
    const [activeStep, setActiveStep] = React.useState(0);

    const handleNext = () => {
      setActiveStep((prevActiveStep) => prevActiveStep + 1);
    };

    const handleBack = () => {
      setActiveStep((prevActiveStep) => prevActiveStep - 1);
    };

    const nextButtonRef = React.useRef<HTMLButtonElement>(null);
    const backButtonRef = React.useRef<HTMLButtonElement>(null);
    const previousActiveStepRef = React.useRef(activeStep);

    // Manage focus when the active step changes.
    React.useEffect(() => {
      const previousActiveStep = previousActiveStepRef.current;
      previousActiveStepRef.current = activeStep;

      if (activeStep === 0 && previousActiveStep === 1) {
        // If the user is going back to the first step, focus the "Next" button.
        nextButtonRef.current!.focus();
        return;
      }
      if (activeStep === steps - 1 && previousActiveStep === steps - 2) {
        // If the user is going to the last step, focus the "Back" button.
        backButtonRef.current!.focus();
      }
    }, [activeStep]);

    return (
      <MobileStepper
        variant="dots"
        steps={steps}
        position="static"
        activeStep={activeStep}
        sx={{ maxWidth: 400, flexGrow: 1 }}
        slotProps={{
          progress: {
            'aria-label': 'stepper dotted progress',
          },
        }}
        nextButton={
          <Button
            size="small"
            onClick={handleNext}
            disabled={activeStep === 5}
            ref={vueElementRef(nextButtonRef)}
          >
            Next
            {theme.direction === 'rtl' ? (
              <KeyboardArrowLeft />
            ) : (
              <KeyboardArrowRight />
            )}
          </Button>
        }
        backButton={
          <Button
            size="small"
            onClick={handleBack}
            disabled={activeStep === 0}
            ref={vueElementRef(backButtonRef)}
          >
            {theme.direction === 'rtl' ? (
              <KeyboardArrowRight />
            ) : (
              <KeyboardArrowLeft />
            )}
            Back
          </Button>
        }
      />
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

export const DotsMobileStepper: Story = {
  name: 'Dots Mobile Stepper',
  parameters: { layout: 'fullscreen', muiDemo: { bg: true } },
  render: () => ({ setup: () => () => <Demo /> }),
};
