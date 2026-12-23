// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Box, LinearProgress, Typography } from '../../../src';

import type { LinearProgressProps } from '@mui/material/LinearProgress';

type LinearProgressWithLabelAndValueProps = LinearProgressProps & {
  min: number;
  max: number;
  value: number;
};

const LinearProgressWithLabelAndValue = r2v(
  function LinearProgressWithLabelAndValue({
    max,
    min,
    value,
    ...rest
  }: LinearProgressWithLabelAndValueProps) {
    const progressText = `Elevator at floor ${value} out of ${max}.`;
    const progressId = React.useId();
    return (
      <div>
        <Typography
          id={progressId}
          variant="body2"
          color="text.secondary"
          sx={{ mr: 1 }}
        >
          Elevator status
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Box sx={{ width: '100%', mr: 1 }}>
            <LinearProgress
              variant="determinate"
              aria-labelledby={progressId}
              aria-valuetext={progressText}
              min={min}
              max={max}
              value={value}
              {...rest}
            />
          </Box>
          <Box sx={{ whiteSpace: 'nowrap' }}>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              {progressText}
            </Typography>
          </Box>
        </Box>
      </div>
    );
  } as any,
  {
    slotsTransformConfig: {
      default: { transformVNode: true, unwrapSingle: true },
    },
  }
);

const Demo = r2v(
  function LinearWithAriaValueText() {
    const [progress, setProgress] = React.useState(1);

    React.useEffect(() => {
      const timer = setInterval(() => {
        setProgress((prevProgress) =>
          prevProgress >= 10 ? 1 : prevProgress + 1
        );
      }, 800);
      return () => {
        clearInterval(timer);
      };
    }, []);

    return (
      <Box sx={{ width: '100%' }}>
        <LinearProgressWithLabelAndValue value={progress} min={1} max={10} />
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
  title: 'Components/Feedback/Progress',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Progress indicators commonly known as spinners, express an unspecified wait time or display the length of a process.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const LinearWithAriaValueText: Story = {
  name: 'Linear With Aria Value Text',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
