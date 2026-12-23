// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Badge, Box, Stack } from '../../../src';

const shapeSize = 32;

const Demo = r2v(
  function BadgeOverlap() {
    return (
      <Stack spacing={3} direction="row">
        <Badge color="secondary" badgeContent={1}>
          <Rectangle />
        </Badge>
        <Badge color="secondary" variant="dot">
          <Rectangle />
        </Badge>
        <Badge color="secondary" overlap="circular" badgeContent={1}>
          <Circle />
        </Badge>
        <Badge color="secondary" overlap="circular" variant="dot">
          <Circle />
        </Badge>
      </Stack>
    );
  } as any,
  {
    slotsTransformConfig: {
      default: { transformVNode: true, unwrapSingle: true },
    },
  }
);

const Rectangle = r2v(
  function Rectangle() {
    return (
      <Box
        component="span"
        sx={{ bgcolor: 'primary.main', width: shapeSize, height: shapeSize }}
      />
    );
  } as any,
  {
    slotsTransformConfig: {
      default: { transformVNode: true, unwrapSingle: true },
    },
  }
);

const Circle = r2v(
  function Circle() {
    return (
      <Box
        component="span"
        sx={{
          bgcolor: 'primary.main',
          width: shapeSize,
          height: shapeSize,
          borderRadius: '50%',
        }}
      />
    );
  } as any,
  {
    slotsTransformConfig: {
      default: { transformVNode: true, unwrapSingle: true },
    },
  }
);

const meta = {
  title: 'Components/Data Display/Badge',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Badge generates a small badge to the top-right of its child(ren).',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const BadgeOverlap: Story = {
  name: 'Badge Overlap',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
