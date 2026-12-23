// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Box, Paper, Stack } from '../../../src';
import { styled } from '../../support/mui-support';

const Item = styled(Paper)(({ theme }) => ({
  backgroundColor: '#fff',
  ...theme.typography.body2,
  padding: theme.spacing(1),
  textAlign: 'center',
  color: (theme.vars ?? theme).palette.text.secondary,
  flexGrow: 1,
  ...theme.applyStyles('dark', {
    backgroundColor: '#1A2027',
  }),
}));

const Demo = r2v(
  function FlexboxGapStack() {
    return (
      <Box sx={{ width: 200 }}>
        <Stack
          spacing={{ xs: 1, sm: 2 }}
          direction="row"
          useFlexGap
          sx={{ flexWrap: 'wrap' }}
        >
          <Item>Item 1</Item>
          <Item>Item 2</Item>
          <Item>Long content</Item>
        </Stack>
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

export const FlexboxGapStack: Story = {
  name: 'Flexbox Gap Stack',
  parameters: { layout: 'fullscreen', muiDemo: { bg: true } },
  render: () => ({ setup: () => () => <Demo /> }),
};
