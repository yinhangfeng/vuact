// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import {
  Box,
  filledInputClasses,
  InputAdornment,
  inputBaseClasses,
  TextField,
} from '../../../src';

const Demo = r2v(
  function InputSuffixShrink() {
    return (
      <Box
        component="form"
        sx={{ '& > :not(style)': { m: 1, width: '25ch' } }}
        noValidate
        autoComplete="off"
      >
        <TextField
          id="outlined-suffix-shrink"
          label="Outlined"
          variant="outlined"
          slotProps={{
            input: {
              endAdornment: (
                <InputAdornment
                  position="end"
                  sx={{
                    opacity: 0,
                    pointerEvents: 'none',
                    [`[data-shrink=true] ~ .${inputBaseClasses.root} > &`]: {
                      opacity: 1,
                    },
                  }}
                >
                  lbs
                </InputAdornment>
              ),
            },
          }}
        />
        <TextField
          id="filled-suffix-shrink"
          label="Filled"
          variant="filled"
          slotProps={{
            input: {
              endAdornment: (
                <InputAdornment
                  position="end"
                  sx={{
                    alignSelf: 'flex-end',
                    opacity: 0,
                    pointerEvents: 'none',
                    [`.${filledInputClasses.root} &`]: {
                      marginBottom: '7.5px',
                    },
                    [`[data-shrink=true] ~ .${inputBaseClasses.root} > &`]: {
                      opacity: 1,
                    },
                  }}
                >
                  days
                </InputAdornment>
              ),
            },
          }}
        />
        <TextField
          id="standard-suffix-shrink"
          label="Standard"
          variant="standard"
          slotProps={{
            htmlInput: {
              sx: { textAlign: 'right' },
            },
            input: {
              endAdornment: (
                <InputAdornment
                  position="end"
                  sx={{
                    alignSelf: 'flex-end',
                    margin: 0,
                    marginBottom: '5px',
                    opacity: 0,
                    pointerEvents: 'none',
                    [`[data-shrink=true] ~ .${inputBaseClasses.root} > &`]: {
                      opacity: 1,
                    },
                  }}
                >
                  @gmail.com
                </InputAdornment>
              ),
            },
          }}
        />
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

export const InputSuffixShrink: Story = {
  name: 'Input Suffix Shrink',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
