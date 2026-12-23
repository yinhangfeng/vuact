// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Grid, Skeleton, Typography } from '../../../src';

import type { TypographyProps } from '@mui/material/Typography';

const variants = [
  'h1',
  'h3',
  'body1',
  'caption',
] as readonly TypographyProps['variant'][];

const TypographyDemo = r2v(
  function TypographyDemo(props: { loading?: boolean }) {
    const { loading = false } = props;

    return (
      <div>
        {variants.map((variant) => (
          <Typography component="div" key={variant} variant={variant}>
            {loading ? <Skeleton /> : variant}
          </Typography>
        ))}
      </div>
    );
  } as any,
  {
    slotsTransformConfig: {
      default: { transformVNode: true, unwrapSingle: true },
    },
  }
);

const Demo = r2v(
  function SkeletonTypography() {
    return (
      <Grid container spacing={8}>
        <Grid size="grow">
          <TypographyDemo loading />
        </Grid>
        <Grid size="grow">
          <TypographyDemo />
        </Grid>
      </Grid>
    );
  } as any,
  {
    slotsTransformConfig: {
      default: { transformVNode: true, unwrapSingle: true },
    },
  }
);

const meta = {
  title: 'Components/Feedback/Skeleton',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Display a placeholder preview of your content before the data gets loaded to reduce load-time frustration.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const SkeletonTypography: Story = {
  name: 'Skeleton Typography',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
