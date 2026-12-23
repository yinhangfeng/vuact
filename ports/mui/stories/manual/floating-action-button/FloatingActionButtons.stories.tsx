// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Box, Fab } from '../../../src';
import {
  AddIcon,
  EditIcon,
  FavoriteIcon,
  NavigationIcon,
} from '../../support/mui-icons';

const Demo = r2v(
  function FloatingActionButtons() {
    return (
      <Box sx={{ '& > :not(style)': { m: 1 } }}>
        <Fab color="primary" aria-label="add">
          <AddIcon />
        </Fab>
        <Fab color="secondary" aria-label="edit">
          <EditIcon />
        </Fab>
        <Fab variant="extended">
          <NavigationIcon sx={{ mr: 1 }} />
          Navigate
        </Fab>
        <Fab disabled aria-label="like">
          <FavoriteIcon />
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

export const FloatingActionButtons: Story = {
  name: 'Floating Action Buttons',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
