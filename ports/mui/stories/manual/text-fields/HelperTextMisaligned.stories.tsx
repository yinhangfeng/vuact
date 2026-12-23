// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Box, TextField } from '../../../src';

const Demo = r2v(
  function HelperTextMisaligned() {
    return (
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          '& > :not(style)': { m: 1 },
        }}
      >
        <TextField
          helperText="Please enter your name"
          id="demo-helper-text-misaligned"
          label="Name"
        />
        <TextField id="demo-helper-text-misaligned-no-helper" label="Name" />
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
  title: 'Components/Inputs/Text Field',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: { component: 'Text Fields let users enter and edit text.' },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const HelperTextMisaligned: Story = {
  name: 'Helper Text Misaligned',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
