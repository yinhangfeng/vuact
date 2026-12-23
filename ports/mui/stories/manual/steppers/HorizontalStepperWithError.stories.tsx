// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Box, Step, StepLabel, Stepper, Typography } from '../../../src';

const steps = [
  'Select campaign settings',
  'Create an ad group',
  'Create an ad',
];

const Demo = r2v(
  function HorizontalStepperWithError() {
    const isStepFailed = (step: number) => {
      return step === 1;
    };

    return (
      <Box sx={{ width: '100%' }}>
        <Stepper activeStep={1}>
          {steps.map((label, index) => {
            const labelProps: {
              optional?: React.ReactNode;
              error?: boolean;
            } = {};
            if (isStepFailed(index)) {
              labelProps.optional = (
                <Typography variant="caption" color="error">
                  Alert message
                </Typography>
              );
              labelProps.error = true;
            }

            return (
              <Step key={label}>
                <StepLabel {...labelProps}>{label}</StepLabel>
              </Step>
            );
          })}
        </Stepper>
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

export const HorizontalStepperWithError: Story = {
  name: 'Horizontal Stepper With Error',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
