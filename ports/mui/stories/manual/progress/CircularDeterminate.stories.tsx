// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { CircularProgress, Stack } from '../../../src';

const Demo = r2v(
  function CircularDeterminate() {
    const [progress, setProgress] = React.useState(0);

    React.useEffect(() => {
      const timer = setInterval(() => {
        setProgress((prevProgress) =>
          prevProgress >= 100 ? 0 : prevProgress + 10
        );
      }, 800);

      return () => {
        clearInterval(timer);
      };
    }, []);

    return (
      <Stack spacing={2} direction="row">
        <CircularProgress
          variant="determinate"
          value={25}
          aria-label="Export data"
        />
        <CircularProgress
          variant="determinate"
          value={50}
          aria-label="Export data"
        />
        <CircularProgress
          variant="determinate"
          value={75}
          aria-label="Export data"
        />
        <CircularProgress
          variant="determinate"
          value={100}
          aria-label="Export data"
        />
        <CircularProgress
          variant="determinate"
          value={progress}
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

export const CircularDeterminate: Story = {
  name: 'Circular Determinate',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
