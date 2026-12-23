// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Box, Grid } from '../../../src';

const Demo = r2v(
  function HalfBorderedGrid() {
    const colWidth = { xs: 12, sm: 6, md: 4, lg: 3 } as const;
    return (
      <Box sx={{ flexGrow: 1, p: 2 }}>
        <Grid
          container
          sx={(theme) => ({
            '--Grid-borderWidth': '1px',
            borderTop: 'var(--Grid-borderWidth) solid',
            borderColor: 'divider',
            '& > div': {
              borderRight: 'var(--Grid-borderWidth) solid',
              borderBottom: 'var(--Grid-borderWidth) solid',
              borderColor: 'divider',
              ...(Object.keys(colWidth) as Array<keyof typeof colWidth>).reduce(
                (result, key) => ({
                  ...result,
                  [`&:nth-of-type(${12 / colWidth[key]}n)`]: {
                    [theme.breakpoints.only(key)]: {
                      borderRight: 'none',
                    },
                  },
                }),
                {}
              ),
            },
          })}
        >
          {[...Array(6)].map((_, index) => (
            <Grid key={index} size={colWidth} sx={{ minHeight: 160 }} />
          ))}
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

export const HalfBorderedGrid: Story = {
  name: 'Half Bordered Grid',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
