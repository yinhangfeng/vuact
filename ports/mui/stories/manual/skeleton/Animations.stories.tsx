// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Box, Skeleton } from '../../../src';

const Demo = r2v(
  function Animations() {
    return (
      <Box sx={{ width: 300 }}>
        <Skeleton />
        <Skeleton animation="wave" />
        <Skeleton animation={false} />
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

export const Animations: Story = {
  name: 'Animations',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
