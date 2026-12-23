// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Box, Divider } from '../../../src';
import { FormatBoldIcon, FormatItalicIcon } from '../../support/mui-icons';

const Demo = r2v(
  function FlexDivider() {
    return (
      <Box
        sx={{
          display: 'inline-flex',
          alignItems: 'center',
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: 2,
          bgcolor: 'background.paper',
          color: 'text.secondary',
          '& svg': {
            m: 1,
          },
        }}
      >
        <FormatBoldIcon />
        <Divider orientation="vertical" variant="middle" flexItem />
        <FormatItalicIcon />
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
  title: 'Components/Data Display/Divider',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'The Divider component provides a thin, unobtrusive line for grouping elements to reinforce visual hierarchy.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const FlexDivider: Story = {
  name: 'Flex Divider',
  parameters: { layout: 'fullscreen', muiDemo: { bg: true } },
  render: () => ({ setup: () => () => <Demo /> }),
};
