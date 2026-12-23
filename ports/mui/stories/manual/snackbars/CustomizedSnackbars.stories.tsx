// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Alert, Button, Snackbar } from '../../../src';

import type { SnackbarCloseReason } from '@mui/material/Snackbar';

const Demo = r2v(
  function CustomizedSnackbars() {
    const [open, setOpen] = React.useState(false);

    const handleClick = () => {
      setOpen(true);
    };

    const handleClose = (
      event?: React.SyntheticEvent | Event | null,
      reason?: SnackbarCloseReason
    ) => {
      if (reason === 'clickaway') {
        return;
      }

      setOpen(false);
    };

    return (
      <div>
        <Button onClick={handleClick}>Open Snackbar</Button>
        <Snackbar open={open} autoHideDuration={6000} onClose={handleClose}>
          <Alert
            onClose={handleClose}
            severity="success"
            variant="filled"
            sx={{ width: '100%' }}
          >
            This is a success Alert inside a Snackbar!
          </Alert>
        </Snackbar>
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
  title: 'Components/Feedback/Snackbar',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Snackbars (also known as toasts) are used for brief notifications of processes that have been or will be performed.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const CustomizedSnackbars: Story = {
  name: 'Customized Snackbars',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
