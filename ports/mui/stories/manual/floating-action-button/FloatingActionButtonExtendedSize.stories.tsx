// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Box, Fab } from '../../../src';
import { NavigationIcon } from '../../support/mui-icons';

const Demo = r2v(
  function FloatingActionButtonExtendedSize() {
    return (
      <Box sx={{ '& > :not(style)': { m: 1 } }}>
        <Fab variant="extended" size="small" color="primary">
          <NavigationIcon sx={{ mr: 1 }} />
          Extended
        </Fab>
        <Fab variant="extended" size="medium" color="primary">
          <NavigationIcon sx={{ mr: 1 }} />
          Extended
        </Fab>
        <Fab variant="extended" color="primary">
          <NavigationIcon sx={{ mr: 1 }} />
          Extended
        </Fab>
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
  title: 'Components/Inputs/Floating Action Button',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'A Floating Action Button (FAB) performs the primary, or most common, action on a screen.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const FloatingActionButtonExtendedSize: Story = {
  name: 'Floating Action Button Extended Size',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
