// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { Fragment } from 'vue';
import { r2v } from 'vuact';
import { Button, IconButton, Snackbar } from '../../../src';
import { CloseIcon } from '../../support/mui-icons';

import type { SnackbarCloseReason } from '@mui/material/Snackbar';

export interface SnackbarMessage {
  message: string;
  key: number;
}

const Demo = r2v(
  function ConsecutiveSnackbars() {
    const [snackPack, setSnackPack] = React.useState<
      readonly SnackbarMessage[]
    >([]);
    const [open, setOpen] = React.useState(false);
    const [messageInfo, setMessageInfo] = React.useState<
      SnackbarMessage | undefined
    >(undefined);

    React.useEffect(() => {
      if (snackPack.length && !messageInfo) {
        // Set a new snack when we don't have an active one
        setMessageInfo({ ...snackPack[0] });
        setSnackPack((prev) => prev.slice(1));
        setOpen(true);
      } else if (snackPack.length && messageInfo && open) {
        // Close an active snack when a new one is added
        setOpen(false);
      }
    }, [snackPack, messageInfo, open]);

    const handleClick = (message: string) => () => {
      setSnackPack((prev) => [...prev, { message, key: new Date().getTime() }]);
    };

    const handleClose = (
      event: React.SyntheticEvent | Event,
      reason?: SnackbarCloseReason
    ) => {
      if (reason === 'clickaway') {
        return;
      }
      setOpen(false);
    };

    const handleExited = () => {
      setMessageInfo(undefined);
    };

    return (
      <div>
        <Button onClick={handleClick('Message A')}>Show message A</Button>
        <Button onClick={handleClick('Message B')}>Show message B</Button>
        <Snackbar
          key={messageInfo ? messageInfo.key : undefined}
          open={open}
          autoHideDuration={6000}
          onClose={handleClose}
          slotProps={{ transition: { onExited: handleExited } }}
          message={messageInfo ? messageInfo.message : undefined}
          action={
            <Fragment>
              <Button color="secondary" size="small" onClick={handleClose}>
                UNDO
              </Button>
              <IconButton
                aria-label="close"
                color="inherit"
                sx={{ p: 0.5 }}
                onClick={handleClose}
              >
                <CloseIcon />
              </IconButton>
            </Fragment>
          }
        />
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

export const ConsecutiveSnackbars: Story = {
  name: 'Consecutive Snackbars',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
