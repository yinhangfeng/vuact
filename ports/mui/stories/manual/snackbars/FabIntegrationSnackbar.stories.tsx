// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { Fragment } from 'vue';
import { r2v } from 'vuact';
import {
  AppBar,
  Button,
  CssBaseline,
  Fab,
  GlobalStyles,
  IconButton,
  Snackbar,
  Toolbar,
  Typography,
} from '../../../src';
import { AddIcon, MenuIcon } from '../../support/mui-icons';

const Demo = r2v(
  function FabIntegrationSnackbar() {
    return (
      <Fragment>
        <CssBaseline />
        <GlobalStyles
          styles={(theme) => ({
            body: { backgroundColor: theme.palette.background.paper },
          })}
        />
        <div>
          <AppBar position="static" color="primary">
            <Toolbar>
              <IconButton
                edge="start"
                sx={{ mr: 2 }}
                color="inherit"
                aria-label="menu"
              >
                <MenuIcon />
              </IconButton>
              <Typography
                variant="h6"
                component="div"
                sx={{
                  color: 'inherit',
                }}
              >
                App bar
              </Typography>
            </Toolbar>
          </AppBar>
          <Fab
            color="secondary"
            sx={(theme) => ({
              position: 'absolute',
              bottom: theme.spacing(2),
              right: theme.spacing(2),
            })}
          >
            <AddIcon />
          </Fab>
          <Snackbar
            open
            autoHideDuration={6000}
            message="Archived"
            action={
              <Button color="inherit" size="small">
                Undo
              </Button>
            }
            sx={{ bottom: { xs: 90, sm: 0 } }}
          />
        </div>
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

export const FabIntegrationSnackbar: Story = {
  name: 'Fab Integration Snackbar',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
