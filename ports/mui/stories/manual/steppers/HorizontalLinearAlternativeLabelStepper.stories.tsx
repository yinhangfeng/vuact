// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Box, Step, StepLabel, Stepper } from '../../../src';

const steps = [
  'Select master blaster campaign settings',
  'Create an ad group',
  'Create an ad',
];

const Demo = r2v(
  function HorizontalLinearAlternativeLabelStepper() {
    return (
      <Box sx={{ width: '100%' }}>
        <Stepper activeStep={1} alternativeLabel>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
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

export const HorizontalLinearAlternativeLabelStepper: Story = {
  name: 'Horizontal Linear Alternative Label Stepper',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
