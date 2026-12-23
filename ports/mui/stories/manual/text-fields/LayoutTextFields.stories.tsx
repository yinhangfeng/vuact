// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Box, TextField } from '../../../src';

const RedBar = r2v(
  function RedBar() {
    return (
      <Box
        sx={(theme) => ({
          height: 20,
          backgroundColor: 'rgba(255, 0, 0, 0.1)',
          ...theme.applyStyles('dark', {
            backgroundColor: 'rgb(255 132 132 / 25%)',
          }),
        })}
      />
    );
  } as any,
  {
    slotsTransformConfig: {
      default: { transformVNode: true, unwrapSingle: true },
    },
  }
);

const Demo = r2v(
  function LayoutTextFields() {
    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          '& .MuiTextField-root': { width: '25ch' },
        }}
      >
        <RedBar />
        <TextField label={'margin="none"'} id="margin-none" />
        <RedBar />
        <TextField label={'margin="dense"'} id="margin-dense" margin="dense" />
        <RedBar />
        <TextField
          label={'margin="normal"'}
          id="margin-normal"
          margin="normal"
        />
        <RedBar />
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

export const LayoutTextFields: Story = {
  name: 'Layout Text Fields',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
