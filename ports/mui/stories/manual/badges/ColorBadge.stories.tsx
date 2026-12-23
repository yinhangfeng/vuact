// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Badge, IconButton, Stack } from '../../../src';
import {
  CalendarMonthIcon,
  FolderOpenIcon,
  ReportProblemOutlinedIcon,
} from '../../support/mui-icons';

const Demo = r2v(
  function ColorBadge() {
    return (
      <Stack spacing={2} direction="row">
        <IconButton aria-label="show 8 shared files">
          <Badge badgeContent={8} color="primary">
            <FolderOpenIcon />
          </Badge>
        </IconButton>
        <IconButton aria-label="show 2 confirmed events">
          <Badge badgeContent={2} color="success">
            <CalendarMonthIcon />
          </Badge>
        </IconButton>
        <IconButton aria-label="show 1 critical alert">
          <Badge badgeContent={1} color="error">
            <ReportProblemOutlinedIcon />
          </Badge>
        </IconButton>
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

export const ColorBadge: Story = {
  name: 'Color Badge',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
