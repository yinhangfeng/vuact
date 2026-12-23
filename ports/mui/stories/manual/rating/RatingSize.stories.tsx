// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Rating, Stack } from '../../../src';

const Demo = r2v(
  function RatingSize() {
    return (
      <Stack spacing={1}>
        <Rating name="size-small" defaultValue={2} size="small" />
        <Rating name="size-medium" defaultValue={2} />
        <Rating name="size-large" defaultValue={2} size="large" />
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

export const RatingSize: Story = {
  name: 'Rating Size',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
