// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Box, Grid, Paper, Stack } from '../../../src';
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
  function ColumnLayoutInsideGrid() {
    return (
      <Box sx={{ flexGrow: 1 }}>
        <Grid container spacing={2}>
          <Grid size={4}>
            <Stack spacing={2}>
              <Item>Column 1 - Row 1</Item>
              <Item>Column 1 - Row 2</Item>
              <Item>Column 1 - Row 3</Item>
            </Stack>
          </Grid>
          <Grid size={8}>
            <Item sx={{ height: '100%', boxSizing: 'border-box' }}>
              Column 2
            </Item>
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

export const ColumnLayoutInsideGrid: Story = {
  name: 'Column Layout Inside Grid',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
