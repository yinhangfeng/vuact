// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Avatar, colors, Stack } from '../../../src';
import {
  AssignmentIcon,
  FolderIcon,
  PageviewIcon,
} from '../../support/mui-icons';
const { green, pink } = colors;

const Demo = r2v(
  function IconAvatars() {
    return (
      <Stack direction="row" spacing={2}>
        <Avatar>
          <FolderIcon />
        </Avatar>
        <Avatar sx={{ bgcolor: pink[500] }}>
          <PageviewIcon />
        </Avatar>
        <Avatar sx={{ bgcolor: green[500] }}>
          <AssignmentIcon />
        </Avatar>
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
  title: 'Components/Data Display/Avatar',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Avatars are found throughout material design with uses in everything from tables to dialog menus.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const IconAvatars: Story = {
  name: 'Icon Avatars',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
