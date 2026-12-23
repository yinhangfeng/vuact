// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Box, LinearProgress, Typography } from '../../../src';

import type { LinearProgressProps } from '@mui/material/LinearProgress';

const LinearProgressWithLabelAndValue = r2v(
  function LinearProgressWithLabelAndValue(
    props: LinearProgressProps & { value: number }
  ) {
    const progressId = React.useId();
    return (
      <div>
        <Typography id={progressId} variant="body2" color="text.secondary">
          Uploading photos…
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Box sx={{ width: '100%', mr: 1 }}>
            <LinearProgress
              variant="determinate"
              aria-labelledby={progressId}
              {...props}
            />
          </Box>
          <Box sx={{ minWidth: 35 }}>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              {`${Math.round(props.value)}%`}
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
  function LinearWithValueLabel() {
    const [progress, setProgress] = React.useState(10);

    React.useEffect(() => {
      const timer = setInterval(() => {
        setProgress((prevProgress) =>
          prevProgress >= 100 ? 10 : prevProgress + 10
        );
      }, 800);
      return () => {
        clearInterval(timer);
      };
    }, []);

    return (
      <Box sx={{ width: '100%' }}>
        <LinearProgressWithLabelAndValue value={progress} />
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

export const LinearWithValueLabel: Story = {
  name: 'Linear With Value Label',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
