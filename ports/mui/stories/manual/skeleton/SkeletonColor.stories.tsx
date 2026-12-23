// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Box, Skeleton } from '../../../src';

const Demo = r2v(
  function SkeletonColor() {
    return (
      <Box
        sx={{
          bgcolor: '#121212',
          p: 8,
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
        }}
      >
        <Skeleton
          sx={{ bgcolor: 'grey.900' }}
          variant="rectangular"
          width={210}
          height={118}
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
  title: 'Components/Feedback/Skeleton',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Display a placeholder preview of your content before the data gets loaded to reduce load-time frustration.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const SkeletonColor: Story = {
  name: 'Skeleton Color',
  parameters: { layout: 'fullscreen', muiDemo: { bg: 'inline' } },
  render: () => ({ setup: () => () => <Demo /> }),
};
