// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Slider, Stack } from '../../../src';

const Demo = r2v(
  function VerticalSlider() {
    return (
      <Stack sx={{ height: 300 }} spacing={1} direction="row">
        <Slider
          aria-label="Temperature"
          orientation="vertical"
          getAriaValueText={getAriaValueText}
          valueLabelDisplay="auto"
          defaultValue={30}
        />
        <Slider
          aria-label="Temperature"
          orientation="vertical"
          defaultValue={30}
          valueLabelDisplay="auto"
          disabled
        />
        <Slider
          getAriaLabel={() => 'Temperature'}
          orientation="vertical"
          getAriaValueText={getAriaValueText}
          defaultValue={[20, 37]}
          valueLabelDisplay="auto"
          marks={marks}
        />
      </Stack>
    );
  } as any,
  {
    slotsTransformConfig: {
      default: { transformVNode: true, unwrapSingle: true },
    },
  }
);

function getAriaValueText(value: number) {
  return `${value}°C`;
}

const marks = [
  {
    value: 0,
    label: '0°C',
  },
  {
    value: 20,
    label: '20°C',
  },
  {
    value: 37,
    label: '37°C',
  },
  {
    value: 100,
    label: '100°C',
  },
];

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

export const VerticalSlider: Story = {
  name: 'Vertical Slider',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
