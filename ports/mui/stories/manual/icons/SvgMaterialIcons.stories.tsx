// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Box, Grid, Typography } from '../../../src';
import {
  DeleteForeverIcon,
  DeleteForeverOutlinedIcon,
  DeleteForeverRoundedIcon,
  DeleteForeverSharpIcon,
  DeleteForeverTwoToneIcon,
  DeleteIcon,
  DeleteOutlinedIcon,
  DeleteRoundedIcon,
  DeleteSharpIcon,
  DeleteTwoToneIcon,
  FourKIcon,
  ThreeDRotationIcon,
  ThreeSixtyIcon,
} from '../../support/mui-icons';

const Demo = r2v(
  function SvgMaterialIcons() {
    return (
      <Box sx={{ flexGrow: 1 }}>
        <Grid container sx={{ color: 'text.primary' }}>
          <Grid size={4}>
            <Typography>Filled</Typography>
          </Grid>
          <Grid size={8}>
            <DeleteIcon />
            <DeleteForeverIcon />
          </Grid>
          <Grid size={4}>
            <Typography>Outlined</Typography>
          </Grid>
          <Grid size={8}>
            <DeleteOutlinedIcon />
            <DeleteForeverOutlinedIcon />
          </Grid>
          <Grid size={4}>
            <Typography>Rounded</Typography>
          </Grid>
          <Grid size={8}>
            <DeleteRoundedIcon />
            <DeleteForeverRoundedIcon />
          </Grid>
          <Grid size={4}>
            <Typography>Two Tone</Typography>
          </Grid>
          <Grid size={8}>
            <DeleteTwoToneIcon />
            <DeleteForeverTwoToneIcon />
          </Grid>
          <Grid size={4}>
            <Typography>Sharp</Typography>
          </Grid>
          <Grid size={8}>
            <DeleteSharpIcon />
            <DeleteForeverSharpIcon />
          </Grid>
          <Grid size={4}>
            <Typography>Edge-cases</Typography>
          </Grid>
          <Grid size={8}>
            <ThreeDRotationIcon />
            <FourKIcon />
            <ThreeSixtyIcon />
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
  title: 'Components/Data Display/Icons',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: 'Guidance and suggestions for using icons with Material UI.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const SvgMaterialIcons: Story = {
  name: 'Svg Material Icons',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
