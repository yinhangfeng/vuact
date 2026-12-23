// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Box, Rating, Typography } from '../../../src';
import { styled } from '../../support/mui-support';
import { FavoriteBorderIcon, FavoriteIcon } from '../../support/mui-icons';

const StyledRating = styled(Rating)({
  '& .MuiRating-iconFilled': {
    color: '#ff6d75',
  },
  '& .MuiRating-iconHover': {
    color: '#ff3d47',
  },
});

const Demo = r2v(
  function CustomizedRating() {
    return (
      <Box sx={{ '& > legend': { mt: 2 } }}>
        <Typography component="legend">Custom icon and color</Typography>
        <StyledRating
          name="customized-color"
          defaultValue={2}
          getLabelText={(value: number) =>
            `${value} Heart${value !== 1 ? 's' : ''}`
          }
          precision={0.5}
          icon={<FavoriteIcon fontSize="inherit" />}
          emptyIcon={<FavoriteBorderIcon fontSize="inherit" />}
        />
        <Typography component="legend">10 stars</Typography>
        <Rating name="customized-10" defaultValue={2} max={10} />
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
  title: 'Components/Inputs/Rating',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          "Ratings provide insight regarding others' opinions and experiences, and can allow the user to submit a rating of their own.",
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const CustomizedRating: Story = {
  name: 'Customized Rating',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
