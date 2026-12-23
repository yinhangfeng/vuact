// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Avatar, Stack } from '../../../src';

function stringToColor(string: string) {
  let hash = 0;
  let i;

  /* eslint-disable no-bitwise */
  for (i = 0; i < string.length; i += 1) {
    hash = string.charCodeAt(i) + ((hash << 5) - hash);
  }

  let color = '#';

  for (i = 0; i < 3; i += 1) {
    const value = (hash >> (i * 8)) & 0xff;
    color += `00${value.toString(16)}`.slice(-2);
  }
  /* eslint-enable no-bitwise */

  return color;
}

function stringAvatar(name: string) {
  return {
    sx: {
      bgcolor: stringToColor(name),
    },
    children: `${name.split(' ')[0][0]}${name.split(' ')[1][0]}`,
  };
}

const Demo = r2v(
  function BackgroundLetterAvatars() {
    return (
      <Stack direction="row" spacing={2}>
        <Avatar {...stringAvatar('Kent Dodds')} />
        <Avatar {...stringAvatar('Jed Watson')} />
        <Avatar {...stringAvatar('Tim Neutkens')} />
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

export const BackgroundLetterAvatars: Story = {
  name: 'Background Letter Avatars',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
