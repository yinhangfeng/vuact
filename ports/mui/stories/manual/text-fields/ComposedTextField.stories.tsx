// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import {
  Box,
  FilledInput,
  FormControl,
  FormHelperText,
  Input,
  InputLabel,
  OutlinedInput,
} from '../../../src';

const Demo = r2v(
  function ComposedTextField() {
    const simpleId = React.useId();
    const helperId = React.useId();
    const disabledId = React.useId();
    const errorId = React.useId();
    const outlinedId = React.useId();
    const filledId = React.useId();
    return (
      <Box
        component="form"
        sx={{ '& > :not(style)': { m: 1 } }}
        noValidate
        autoComplete="off"
      >
        <FormControl variant="standard">
          <InputLabel htmlFor={`${simpleId}-input`}>Name</InputLabel>
          <Input id={`${simpleId}-input`} defaultValue="Composed TextField" />
        </FormControl>
        <FormControl variant="standard">
          <InputLabel htmlFor={`${helperId}-input`}>Name</InputLabel>
          <Input
            id={`${helperId}-input`}
            defaultValue="Composed TextField"
            aria-describedby={`${helperId}-helper-text`}
          />
          <FormHelperText id={`${helperId}-helper-text`}>
            Some important helper text
          </FormHelperText>
        </FormControl>
        <FormControl disabled variant="standard">
          <InputLabel htmlFor={`${disabledId}-input`}>Name</InputLabel>
          <Input id={`${disabledId}-input`} defaultValue="Composed TextField" />
          <FormHelperText>Disabled</FormHelperText>
        </FormControl>
        <FormControl error variant="standard">
          <InputLabel htmlFor={`${errorId}-input`}>Name</InputLabel>
          <Input
            id={`${errorId}-input`}
            defaultValue="Composed TextField"
            aria-describedby={`${errorId}-error-text`}
          />
          <FormHelperText id={`${errorId}-error-text`}>Error</FormHelperText>
        </FormControl>
        <FormControl>
          <InputLabel htmlFor={`${outlinedId}-input`}>Name</InputLabel>
          <OutlinedInput
            id={`${outlinedId}-input`}
            defaultValue="Composed TextField"
            label="Name"
          />
        </FormControl>
        <FormControl variant="filled">
          <InputLabel htmlFor={`${filledId}-input`}>Name</InputLabel>
          <FilledInput
            id={`${filledId}-input`}
            defaultValue="Composed TextField"
          />
        </FormControl>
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

export const ComposedTextField: Story = {
  name: 'Composed Text Field',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
