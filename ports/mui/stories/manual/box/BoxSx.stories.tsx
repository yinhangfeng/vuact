// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Box } from '../../../src';
import { ThemeProvider } from '../../support/mui-support';

const Demo = r2v(
  function BoxSx() {
    return (
      <ThemeProvider
        theme={{
          palette: {
            primary: {
              main: '#007FFF',
              dark: '#0066CC',
            },
          },
        }}
      >
        <Box
          sx={{
            width: 100,
            height: 100,
            borderRadius: 1,
            bgcolor: 'primary.main',
            '&:hover': {
              bgcolor: 'primary.dark',
            },
          }}
        />
      </ThemeProvider>
    );
  } as any,
  {
    slotsTransformConfig: {
      default: { transformVNode: true, unwrapSingle: true },
    },
  }
);

const meta = {
  title: 'Components/Layout/Box',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'The Box component is a generic, theme-aware container with access to CSS utilities from MUI System.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const BoxSx: Story = {
  name: 'Box Sx',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
