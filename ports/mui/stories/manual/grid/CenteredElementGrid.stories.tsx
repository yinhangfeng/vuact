// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Avatar, Box, Grid } from '../../../src';

const Demo = r2v(
  function CenteredElementGrid() {
    return (
      <Box sx={{ flexGrow: 1 }}>
        <Grid container spacing={2} sx={{ minHeight: 160 }}>
          <Grid
            sx={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
            }}
            size="grow"
          >
            <Avatar src="/static/images/avatar/1.jpg" />
          </Grid>
          <Grid
            sx={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <Avatar src="/static/images/avatar/2.jpg" />
          </Grid>
          <Grid
            sx={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
            }}
            size="grow"
          >
            <Avatar src="/static/images/avatar/3.jpg" />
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

export const CenteredElementGrid: Story = {
  name: 'Centered Element Grid',
  parameters: { layout: 'fullscreen', muiDemo: { bg: true } },
  render: () => ({ setup: () => () => <Demo /> }),
};
