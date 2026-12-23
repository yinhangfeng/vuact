// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Box, Button, CircularProgress, Fade, Typography } from '../../../src';

const Demo = r2v(
  function DelayingAppearance() {
    const [loading, setLoading] = React.useState(false);
    const [query, setQuery] = React.useState('idle');
    const timerRef = React.useRef<ReturnType<typeof setTimeout>>(undefined);

    React.useEffect(
      () => () => {
        clearTimeout(timerRef.current);
      },
      []
    );

    const handleClickLoading = () => {
      setLoading((prevLoading) => !prevLoading);
    };

    const handleClickQuery = () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }

      if (query !== 'idle') {
        setQuery('idle');
        return;
      }

      setQuery('progress');
      timerRef.current = setTimeout(() => {
        setQuery('success');
      }, 2000);
    };

    return (
      <Box
        sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}
      >
        <Box sx={{ height: 40 }}>
          <Fade
            in={loading}
            style={{
              transitionDelay: loading ? '800ms' : '0ms',
            }}
            unmountOnExit
          >
            <CircularProgress aria-label="Loading…" />
          </Fade>
        </Box>
        <Button onClick={handleClickLoading} sx={{ m: 2 }}>
          {loading ? 'Stop loading' : 'Loading'}
        </Button>
        <Box sx={{ height: 40 }}>
          {query === 'success' ? (
            <Typography>Success!</Typography>
          ) : (
            <Fade
              in={query === 'progress'}
              style={{
                transitionDelay: query === 'progress' ? '800ms' : '0ms',
              }}
              unmountOnExit
            >
              <CircularProgress aria-label="Loading…" />
            </Fade>
          )}
        </Box>
        <Button onClick={handleClickQuery} sx={{ m: 2 }}>
          {query !== 'idle' ? 'Reset' : 'Simulate a load'}
        </Button>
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

export const DelayingAppearance: Story = {
  name: 'Delaying Appearance',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
