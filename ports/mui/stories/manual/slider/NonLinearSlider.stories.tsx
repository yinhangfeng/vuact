// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Box, Slider, Typography } from '../../../src';

function valueLabelFormat(value: number) {
  const units = ['KB', 'MB', 'GB', 'TB'];

  let unitIndex = 0;
  let scaledValue = value;

  while (scaledValue >= 1024 && unitIndex < units.length - 1) {
    unitIndex += 1;
    scaledValue /= 1024;
  }

  return `${scaledValue} ${units[unitIndex]}`;
}

function calculateValue(value: number) {
  return 2 ** value;
}

const Demo = r2v(
  function NonLinearSlider() {
    const [value, setValue] = React.useState<number>(10);

    const handleChange = (event: Event, newValue: number) => {
      setValue(newValue);
    };

    return (
      <Box sx={{ width: 250 }}>
        <Typography id="non-linear-slider" gutterBottom>
          Storage: {valueLabelFormat(calculateValue(value))}
        </Typography>
        <Slider
          value={value}
          min={5}
          step={1}
          max={30}
          scale={calculateValue}
          getAriaValueText={valueLabelFormat}
          valueLabelFormat={valueLabelFormat}
          onChange={handleChange}
          valueLabelDisplay="auto"
          aria-labelledby="non-linear-slider"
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

export const NonLinearSlider: Story = {
  name: 'Non Linear Slider',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
