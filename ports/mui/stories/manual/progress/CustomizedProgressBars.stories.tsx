// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { Fragment } from 'vue';
import { r2v } from 'vuact';
import {
  CircularProgress,
  circularProgressClasses,
  LinearProgress,
  linearProgressClasses,
  Stack,
} from '../../../src';
import { styled } from '../../support/mui-support';

import type { CircularProgressProps } from '@mui/material/CircularProgress';

const BorderLinearProgress = styled(LinearProgress)(({ theme }) => ({
  height: 10,
  borderRadius: 5,
  [`&.${linearProgressClasses.colorPrimary}`]: {
    backgroundColor: theme.palette.grey[200],
    ...theme.applyStyles('dark', {
      backgroundColor: theme.palette.grey[800],
    }),
  },
  [`& .${linearProgressClasses.bar}`]: {
    borderRadius: 5,
    backgroundColor: '#1a90ff',
    ...theme.applyStyles('dark', {
      backgroundColor: '#308fe8',
    }),
  },
}));

// Inspired by the former Facebook spinners.
const FacebookCircularProgress = r2v(
  function FacebookCircularProgress(props: CircularProgressProps) {
    return (
      <CircularProgress
        variant="indeterminate"
        disableShrink
        enableTrackSlot
        sx={(theme) => ({
          color: '#1a90ff',
          animationDuration: '550ms',
          [`& .${circularProgressClasses.circle}`]: {
            strokeLinecap: 'round',
          },
          [`& .${circularProgressClasses.track}`]: {
            opacity: 1,
            stroke: (theme.vars || theme).palette.grey[200],
            ...theme.applyStyles('dark', {
              stroke: (theme.vars || theme).palette.grey[800],
            }),
          },
          ...theme.applyStyles('dark', {
            color: '#308fe8',
          }),
        })}
        size={40}
        thickness={4}
        aria-label="Loading…"
        {...props}
      />
    );
  } as any,
  {
    slotsTransformConfig: {
      default: { transformVNode: true, unwrapSingle: true },
    },
  }
);

// From https://github.com/mui/material-ui/issues/9496#issuecomment-959408221
const GradientCircularProgress = r2v(
  function GradientCircularProgress() {
    return (
      <Fragment>
        <svg width={0} height={0}>
          <defs>
            <linearGradient id="my_gradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#e01cd5" />
              <stop offset="100%" stopColor="#1CB5E0" />
            </linearGradient>
          </defs>
        </svg>
        <CircularProgress
          aria-label="Loading…"
          sx={{ 'svg circle': { stroke: 'url(#my_gradient)' } }}
        />
      </Fragment>
    );
  } as any,
  {
    slotsTransformConfig: {
      default: { transformVNode: true, unwrapSingle: true },
    },
  }
);
const Demo = r2v(
  function CustomizedProgressBars() {
    return (
      <Stack spacing={2} sx={{ flexGrow: 1 }}>
        <FacebookCircularProgress />
        <GradientCircularProgress />
        <br />
        <BorderLinearProgress
          variant="determinate"
          value={50}
          aria-label="Export data"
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

export const CustomizedProgressBars: Story = {
  name: 'Customized Progress Bars',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
