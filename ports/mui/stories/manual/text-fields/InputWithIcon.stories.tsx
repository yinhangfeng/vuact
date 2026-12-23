// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import {
  Box,
  FormControl,
  Input,
  InputAdornment,
  InputLabel,
  TextField,
} from '../../../src';
import { AccountCircleIcon as AccountCircle } from '../../support/mui-icons';

const Demo = r2v(
  function InputWithIcon() {
    const adornmentId = React.useId();
    const textFieldId = React.useId();
    const sxId = React.useId();
    return (
      <Box sx={{ '& > :not(style)': { m: 1 } }}>
        <FormControl variant="standard">
          <InputLabel htmlFor={`${adornmentId}-input`}>
            With a start adornment
          </InputLabel>
          <Input
            id={`${adornmentId}-input`}
            startAdornment={
              <InputAdornment position="start">
                <AccountCircle />
              </InputAdornment>
            }
          />
        </FormControl>
        <TextField
          id={`${textFieldId}-input`}
          label="TextField"
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <AccountCircle />
                </InputAdornment>
              ),
            },
          }}
          variant="standard"
        />
        <Box sx={{ display: 'flex', alignItems: 'flex-end' }}>
          <AccountCircle sx={{ color: 'action.active', mr: 1, my: 0.5 }} />
          <TextField id={`${sxId}-input`} label="With sx" variant="standard" />
        </Box>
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

export const InputWithIcon: Story = {
  name: 'Input With Icon',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
