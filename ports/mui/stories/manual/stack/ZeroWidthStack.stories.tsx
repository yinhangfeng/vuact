// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Avatar, Box, Paper, Stack, Typography } from '../../../src';
import { styled } from '../../support/mui-support';

const Item = styled(Paper)(({ theme }) => ({
  backgroundColor: '#fff',
  ...theme.typography.body2,
  padding: theme.spacing(1),
  textAlign: 'center',
  color: (theme.vars ?? theme).palette.text.secondary,
  maxWidth: 400,
  ...theme.applyStyles('dark', {
    backgroundColor: '#1A2027',
  }),
}));

const message = `Truncation should be conditionally applicable on this long line of text
 as this is a much longer line than what the container can support.`;

const Demo = r2v(
  function ZeroWidthStack() {
    return (
      <Box sx={{ flexGrow: 1, overflow: 'hidden', px: 3 }}>
        <Item sx={{ my: 1, mx: 'auto', p: 2 }}>
          <Stack spacing={2} direction="row" sx={{ alignItems: 'center' }}>
            <Avatar>W</Avatar>
            <Typography noWrap>{message}</Typography>
          </Stack>
        </Item>
        <Item sx={{ my: 1, mx: 'auto', p: 2 }}>
          <Stack spacing={2} direction="row" sx={{ alignItems: 'center' }}>
            <Stack>
              <Avatar>W</Avatar>
            </Stack>
            <Stack sx={{ minWidth: 0 }}>
              <Typography noWrap>{message}</Typography>
            </Stack>
          </Stack>
        </Item>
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
  title: 'Components/Layout/Stack',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Stack is a container component for arranging elements vertically or horizontally.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const ZeroWidthStack: Story = {
  name: 'Zero Width Stack',
  parameters: { layout: 'fullscreen', muiDemo: { bg: true } },
  render: () => ({ setup: () => () => <Demo /> }),
};
