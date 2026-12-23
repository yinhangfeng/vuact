// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import {
  AppBar,
  createTheme,
  IconButton,
  Stack,
  Toolbar,
  Typography,
} from '../../../src';
import { ThemeProvider } from '../../support/mui-support';
import { MenuIcon } from '../../support/mui-icons';

function appBarLabel(label: string) {
  return (
    <Toolbar>
      <IconButton edge="start" color="inherit" aria-label="menu" sx={{ mr: 2 }}>
        <MenuIcon />
      </IconButton>
      <Typography variant="h6" noWrap component="div" sx={{ flexGrow: 1 }}>
        {label}
      </Typography>
    </Toolbar>
  );
}

const darkTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#1976d2',
    },
  },
});

const Demo = r2v(
  function EnableColorOnDarkAppBar() {
    return (
      <Stack spacing={2} sx={{ flexGrow: 1 }}>
        <ThemeProvider theme={darkTheme}>
          <AppBar position="static" color="primary" enableColorOnDark>
            {appBarLabel('enableColorOnDark')}
          </AppBar>
          <AppBar position="static" color="primary">
            {appBarLabel('default')}
          </AppBar>
        </ThemeProvider>
      </Stack>
    );
  } as any,
  {
    slotsTransformConfig: {
      default: { transformVNode: true, unwrapSingle: true },
    },
  }
);

const meta = {
  title: 'Components/Surfaces/App Bar',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'The App Bar displays information and actions relating to the current screen.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const EnableColorOnDarkAppBar: Story = {
  name: 'Enable Color On Dark App Bar',
  parameters: { layout: 'fullscreen', muiDemo: { bg: true } },
  render: () => ({ setup: () => () => <Demo /> }),
};
