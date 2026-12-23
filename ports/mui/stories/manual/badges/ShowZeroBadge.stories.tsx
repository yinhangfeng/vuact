// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Badge, IconButton, Stack } from '../../../src';
import { MailIcon } from '../../support/mui-icons';

const Demo = r2v(
  function ShowZeroBadge() {
    return (
      <Stack spacing={2} direction="row">
        <IconButton aria-label="show no unread messages">
          <Badge color="secondary" badgeContent={0}>
            <MailIcon />
          </Badge>
        </IconButton>
        <IconButton aria-label="show 0 unread messages">
          <Badge color="secondary" badgeContent={0} showZero>
            <MailIcon />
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

export const ShowZeroBadge: Story = {
  name: 'Show Zero Badge',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
