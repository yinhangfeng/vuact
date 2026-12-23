// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Box, Slider, Typography } from '../../../src';

const MAX = 100;
const MIN = 0;
const marks = [
  {
    value: MIN,
    label: '',
  },
  {
    value: MAX,
    label: '',
  },
];

const Demo = r2v(
  function CustomMarks() {
    const [val, setVal] = React.useState<number>(MIN);
    const handleChange = (_: Event, newValue: number) => {
      setVal(newValue);
    };

    return (
      <Box sx={{ width: 250 }}>
        <Slider
          marks={marks}
          step={10}
          value={val}
          valueLabelDisplay="auto"
          min={MIN}
          max={MAX}
          onChange={handleChange}
        />
        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
          <Typography
            variant="body2"
            onClick={() => setVal(MIN)}
            sx={{ cursor: 'pointer' }}
          >
            {MIN} min
          </Typography>
          <Typography
            variant="body2"
            onClick={() => setVal(MAX)}
            sx={{ cursor: 'pointer' }}
          >
            {MAX} max
          </Typography>
        </Box>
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

export const CustomMarks: Story = {
  name: 'Custom Marks',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
