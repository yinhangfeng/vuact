// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Box, Grid, Paper } from '../../../src';
import { styled } from '../../support/mui-support';

const Item = styled(Paper)(({ theme }) => ({
  backgroundColor: '#fff',
  ...theme.typography.body2,
  padding: theme.spacing(1),
  textAlign: 'center',
  color: (theme.vars ?? theme).palette.text.secondary,
  ...theme.applyStyles('dark', {
    backgroundColor: '#1A2027',
  }),
}));

const Demo = r2v(
  function NestedGridColumns() {
    return (
      <Box sx={{ flexGrow: 1 }}>
        <Grid container spacing={2} columns={24}>
          <Grid size={8}>
            <Item>size=8/24</Item>
          </Grid>
          <Grid container size={16}>
            <Grid size={12}>
              <Item>nested size=12/24</Item>
            </Grid>
            <Grid size={12}>
              <Item>nested size=12/24</Item>
            </Grid>
          </Grid>
          <Grid size={8}>
            <Item>size=8/24</Item>
          </Grid>
          <Grid container columns={12} size={16}>
            <Grid size={6}>
              <Item>nested size=6/12</Item>
            </Grid>
            <Grid size={6}>
              <Item>nested size=6/12</Item>
            </Grid>
          </Grid>
        </Grid>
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
  title: 'Components/Layout/Grid',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'The responsive layout grid adapts to screen size and orientation, ensuring consistency across layouts.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const NestedGridColumns: Story = {
  name: 'Nested Grid Columns',
  parameters: { layout: 'fullscreen', muiDemo: { bg: true } },
  render: () => ({ setup: () => () => <Demo /> }),
};
