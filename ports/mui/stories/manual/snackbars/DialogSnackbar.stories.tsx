// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { Fragment } from 'vue';
import { r2v } from 'vuact';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Snackbar,
} from '../../../src';

import type { SnackbarCloseReason } from '@mui/material/Snackbar';

const Demo = r2v(
  function DialogSnackbar() {
    const [dialogOpen, setDialogOpen] = React.useState(false);
    const [snackbarOpen, setSnackbarOpen] = React.useState(false);

    const handleDialogClose = () => {
      setDialogOpen(false);
      setSnackbarOpen(false);
    };

    const handleSnackbarClose = (
      _event: React.SyntheticEvent | Event,
      reason: SnackbarCloseReason
    ) => {
      if (reason === 'clickaway') {
        return;
      }
      setSnackbarOpen(false);
    };

    return (
      <Fragment>
        <Button onClick={() => setDialogOpen(true)}>Open dialog</Button>
        <Dialog
          open={dialogOpen}
          onClose={(_event, reason) => {
            if (reason === 'escapeKeyDown' && snackbarOpen) {
              setSnackbarOpen(false);
              return;
            }
            handleDialogClose();
          }}
          aria-labelledby="snackbar-dialog-title"
          aria-describedby="snackbar-dialog-description"
        >
          <DialogTitle id="snackbar-dialog-title">
            Snackbar in a dialog
          </DialogTitle>
          <DialogContent>
            <DialogContentText id="snackbar-dialog-description">
              Show the snackbar, then press Escape to close it. Press Escape
              again to close the dialog.
            </DialogContentText>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleDialogClose}>Close</Button>
            <Button onClick={() => setSnackbarOpen(true)}>Show snackbar</Button>
          </DialogActions>
          <Snackbar
            open={snackbarOpen}
            onClose={handleSnackbarClose}
            message="Press Escape to close this snackbar"
          />
        </Dialog>
      </Fragment>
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

export const DialogSnackbar: Story = {
  name: 'Dialog Snackbar',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
