// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Box, Rating } from '../../../src';
import { StarIcon } from '../../support/mui-icons';

const labels: { [index: string]: string } = {
  0.5: 'Useless',
  1: 'Useless+',
  1.5: 'Poor',
  2: 'Poor+',
  2.5: 'Ok',
  3: 'Ok+',
  3.5: 'Good',
  4: 'Good+',
  4.5: 'Excellent',
  5: 'Excellent+',
};

const Demo = r2v(
  function TextRating() {
    const value = 3.5;

    return (
      <Box sx={{ width: 200, display: 'flex', alignItems: 'center' }}>
        <Rating
          name="text-feedback"
          value={value}
          readOnly
          precision={0.5}
          emptyIcon={<StarIcon style={{ opacity: 0.55 }} fontSize="inherit" />}
        />
        <Box sx={{ ml: 2 }}>{labels[value]}</Box>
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

export const TextRating: Story = {
  name: 'Text Rating',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
