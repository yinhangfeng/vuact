// @ts-nocheck -- 页面级 story，对应 MUI 官方 CSS Baseline 文档页（官方页面无 {{"demo"}} 块）。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Box, CssBaseline, ScopedCssBaseline, Typography } from '../../../src';

const GlobalReset = r2v(
  function GlobalReset() {
    return (
      <>
        <CssBaseline />
        <Box sx={{ p: 3, maxWidth: 640 }}>
          <Typography variant="h4" gutterBottom>
            CSS Baseline
          </Typography>
          <Typography variant="body1" gutterBottom>
            The CssBaseline component applies a consistent, elegant baseline
            across browsers: margins are removed, box-sizing is border-box, and
            Material UI typography is applied.
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Try toggling the Storybook color mode toolbar to see theme-aware
            body styles.
          </Typography>
        </Box>
      </>
    );
  } as any,
  {
    slotsTransformConfig: {
      default: { transformVNode: true, unwrapSingle: true },
    },
  }
);

const ScopedDemo = r2v(
  function ScopedDemo() {
    return (
      <Box sx={{ p: 3, maxWidth: 640 }}>
        <Typography variant="h5" gutterBottom>
          Scoped baseline
        </Typography>
        <ScopedCssBaseline>
          <Box
            sx={{
              p: 2,
              border: '1px dashed',
              borderColor: 'divider',
              borderRadius: 1,
            }}
          >
            <Typography variant="body1" gutterBottom>
              Apply the baseline only to the children below this wrapper.
            </Typography>
            <ul style={{ margin: 0, paddingLeft: 24 }}>
              <li>Progressive migration without global resets</li>
              <li>Inherits box-sizing and typography defaults</li>
            </ul>
          </Box>
        </ScopedCssBaseline>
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
  title: 'Components/Utils/CSS Baseline',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'The CssBaseline component helps to kickstart an elegant, consistent, and simple baseline to build upon.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const GlobalResetStory: Story = {
  name: 'Global reset',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <GlobalReset /> }),
};

export const ScopedCssBaselineStory: Story = {
  name: 'Scoping on children',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <ScopedDemo /> }),
};
