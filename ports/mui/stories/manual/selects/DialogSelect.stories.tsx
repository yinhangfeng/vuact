// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  InputLabel,
  MenuItem,
  OutlinedInput,
  Select,
} from '../../../src';

import type { SelectChangeEvent } from '@mui/material/Select';

const Demo = r2v(
  function DialogSelect() {
    const nativeId = React.useId();
    const selectId = React.useId();
    const [open, setOpen] = React.useState(false);
    const [age, setAge] = React.useState<number | string>('');

    const handleChange = (event: SelectChangeEvent<typeof age>) => {
      setAge(Number(event.target.value) || '');
    };

    const handleClickOpen = () => {
      setOpen(true);
    };

    const handleDialogClose = (
      _event: React.SyntheticEvent<unknown>,
      reason: string
    ) => {
      if (!['backdropClick', 'escapeKeyDown'].includes(reason)) {
        setOpen(false);
      }
    };

    const handleActionButtonClick = () => {
      setOpen(false);
    };

    return (
      <div>
        <Button onClick={handleClickOpen}>Open select dialog</Button>
        <Dialog open={open} onClose={handleDialogClose}>
          <DialogTitle>Fill the form</DialogTitle>
          <DialogContent>
            <Box component="form" sx={{ display: 'flex', flexWrap: 'wrap' }}>
              <FormControl sx={{ m: 1, minWidth: 120 }}>
                <InputLabel htmlFor={`${nativeId}-select`}>Age</InputLabel>
                <Select
                  native
                  value={age}
                  onChange={handleChange}
                  input={
                    <OutlinedInput label="Age" id={`${nativeId}-select`} />
                  }
                >
                  <option aria-label="None" value="" />
                  <option value={10}>Ten</option>
                  <option value={20}>Twenty</option>
                  <option value={30}>Thirty</option>
                </Select>
              </FormControl>
              <FormControl sx={{ m: 1, minWidth: 120 }}>
                <InputLabel id={`${selectId}-label`}>Age</InputLabel>
                <Select
                  labelId={`${selectId}-label`}
                  id={`${selectId}-select`}
                  value={age}
                  onChange={handleChange}
                  input={<OutlinedInput label="Age" />}
                >
                  <MenuItem value="">
                    <em>None</em>
                  </MenuItem>
                  <MenuItem value={10}>Ten</MenuItem>
                  <MenuItem value={20}>Twenty</MenuItem>
                  <MenuItem value={30}>Thirty</MenuItem>
                </Select>
              </FormControl>
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleActionButtonClick}>Cancel</Button>
            <Button onClick={handleActionButtonClick}>Ok</Button>
          </DialogActions>
        </Dialog>
      </div>
    );
  } as any,
  {
    slotsTransformConfig: {
      default: { transformVNode: true, unwrapSingle: true },
    },
  }
);

const meta = {
  title: 'Components/Inputs/Select',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Select components are used for collecting user provided information from a list of options.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const DialogSelect: Story = {
  name: 'Dialog Select',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
