// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Box, Slider } from '../../../src';

function valuetext(value: number) {
  return `${value}°C`;
}

const Demo = r2v(
  function DiscreteSliderSteps() {
    return (
      <Box sx={{ width: 300 }}>
        <Slider
          aria-label="Small steps"
          defaultValue={0.00000005}
          getAriaValueText={valuetext}
          step={0.00000001}
          marks
          min={-0.00000005}
          max={0.0000001}
          valueLabelDisplay="auto"
        />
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
  title: 'Components/Inputs/Slider',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Sliders allow users to make selections from a range of values.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const DiscreteSliderSteps: Story = {
  name: 'Discrete Slider Steps',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
