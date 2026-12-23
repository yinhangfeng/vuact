// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Box, LinearProgress } from '../../../src';

const Demo = r2v(
  function LinearBuffer() {
    const [progress, setProgress] = React.useState(0);
    const [buffer, setBuffer] = React.useState(10);

    const progressRef = React.useRef(() => {});
    React.useEffect(() => {
      progressRef.current = () => {
        if (progress === 100) {
          setProgress(0);
          setBuffer(10);
        } else {
          setProgress(progress + 1);
          if (buffer < 100 && progress % 5 === 0) {
            const newBuffer = buffer + 1 + Math.random() * 10;
            setBuffer(newBuffer > 100 ? 100 : newBuffer);
          }
        }
      };
    });

    React.useEffect(() => {
      const timer = setInterval(() => {
        progressRef.current();
      }, 100);

      return () => {
        clearInterval(timer);
      };
    }, []);

    return (
      <Box sx={{ width: '100%' }}>
        <LinearProgress
          variant="buffer"
          value={progress}
          valueBuffer={buffer}
          aria-label="Loading…"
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

export const LinearBuffer: Story = {
  name: 'Linear Buffer',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
