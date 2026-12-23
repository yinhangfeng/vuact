// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Box, Slider, Typography } from '../../../src';
import { styled } from '../../support/mui-support';

const Separator = styled('div')(
  ({ theme }) => `
  height: ${theme.spacing(3)};
`
);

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

function valuetext(value: number) {
  return `${value}°C`;
}

const Demo = r2v(
  function TrackFalseSlider() {
    const id = React.useId();
    const rangeId = React.useId();
    return (
      <Box sx={{ width: 250 }}>
        <Typography id={`${id}-label`} gutterBottom>
          Removed track
        </Typography>
        <Slider
          track={false}
          aria-labelledby={`${id}-label`}
          getAriaValueText={valuetext}
          defaultValue={30}
          marks={marks}
        />
        <Separator />
        <Typography id={`${rangeId}-label`} gutterBottom>
          Removed track range slider
        </Typography>
        <Slider
          track={false}
          aria-labelledby={`${rangeId}-label`}
          getAriaValueText={valuetext}
          defaultValue={[20, 37, 50]}
          marks={marks}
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

export const TrackFalseSlider: Story = {
  name: 'Track False Slider',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
