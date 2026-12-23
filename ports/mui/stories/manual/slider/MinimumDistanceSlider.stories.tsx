// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Box, Slider } from '../../../src';

function valuetext(value: number) {
  return `${value}°C`;
}

const minDistance = 10;

const Demo = r2v(
  function MinimumDistanceSlider() {
    const [value1, setValue1] = React.useState<number[]>([20, 37]);

    const handleChange1 = (
      event: Event,
      newValue: number[],
      activeThumb: number
    ) => {
      if (activeThumb === 0) {
        setValue1([Math.min(newValue[0], value1[1] - minDistance), value1[1]]);
      } else {
        setValue1([value1[0], Math.max(newValue[1], value1[0] + minDistance)]);
      }
    };

    const [value2, setValue2] = React.useState<number[]>([20, 37]);

    const handleChange2 = (
      event: Event,
      newValue: number[],
      activeThumb: number
    ) => {
      if (newValue[1] - newValue[0] < minDistance) {
        if (activeThumb === 0) {
          const clamped = Math.min(newValue[0], 100 - minDistance);
          setValue2([clamped, clamped + minDistance]);
        } else {
          const clamped = Math.max(newValue[1], minDistance);
          setValue2([clamped - minDistance, clamped]);
        }
      } else {
        setValue2(newValue);
      }
    };

    return (
      <Box sx={{ width: 300 }}>
        <Slider
          getAriaLabel={() => 'Minimum distance'}
          value={value1}
          onChange={handleChange1}
          valueLabelDisplay="auto"
          getAriaValueText={valuetext}
          disableSwap
        />
        <Slider
          getAriaLabel={() => 'Minimum distance shift'}
          value={value2}
          onChange={handleChange2}
          valueLabelDisplay="auto"
          getAriaValueText={valuetext}
          disableSwap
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

export const MinimumDistanceSlider: Story = {
  name: 'Minimum Distance Slider',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
