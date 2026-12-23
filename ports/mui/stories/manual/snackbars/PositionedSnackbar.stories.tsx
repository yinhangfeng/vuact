// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { Fragment } from 'vue';
import { r2v } from 'vuact';
import { Box, Button, Grid, Snackbar } from '../../../src';

import type { SnackbarOrigin } from '@mui/material/Snackbar';

interface State extends SnackbarOrigin {
  open: boolean;
}

const Demo = r2v(
  function PositionedSnackbar() {
    const [state, setState] = React.useState<State>({
      open: false,
      vertical: 'top',
      horizontal: 'center',
    });
    const { vertical, horizontal, open } = state;

    const handleClick = (newState: SnackbarOrigin) => () => {
      setState({ ...newState, open: true });
    };

    const handleClose = () => {
      setState({ ...state, open: false });
    };

    const buttons = (
      <Fragment>
        <Box sx={{ display: 'flex', justifyContent: 'center' }}>
          <Button
            onClick={handleClick({ vertical: 'top', horizontal: 'center' })}
          >
            Top-Center
          </Button>
        </Box>
        <Grid container sx={{ justifyContent: 'center' }}>
          <Grid size={6}>
            <Button
              onClick={handleClick({ vertical: 'top', horizontal: 'left' })}
            >
              Top-Left
            </Button>
          </Grid>
          <Grid sx={{ textAlign: 'right' }} size={6}>
            <Button
              onClick={handleClick({ vertical: 'top', horizontal: 'right' })}
            >
              Top-Right
            </Button>
          </Grid>
          <Grid size={6}>
            <Button
              onClick={handleClick({ vertical: 'bottom', horizontal: 'left' })}
            >
              Bottom-Left
            </Button>
          </Grid>
          <Grid sx={{ textAlign: 'right' }} size={6}>
            <Button
              onClick={handleClick({ vertical: 'bottom', horizontal: 'right' })}
            >
              Bottom-Right
            </Button>
          </Grid>
        </Grid>
        <Box sx={{ display: 'flex', justifyContent: 'center' }}>
          <Button
            onClick={handleClick({ vertical: 'bottom', horizontal: 'center' })}
          >
            Bottom-Center
          </Button>
        </Box>
      </Fragment>
    );

    return (
      <Box sx={{ width: 500 }}>
        {buttons}
        <Snackbar
          anchorOrigin={{ vertical, horizontal }}
          open={open}
          onClose={handleClose}
          message="I love snacks"
          key={vertical + horizontal}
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

export const PositionedSnackbar: Story = {
  name: 'Positioned Snackbar',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
