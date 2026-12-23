// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Pagination, Stack, Typography } from '../../../src';

const Demo = r2v(
  function PaginationControlled() {
    const [page, setPage] = React.useState(1);
    const handleChange = (event: React.ChangeEvent<unknown>, value: number) => {
      setPage(value);
    };

    return (
      <Stack spacing={2}>
        <Typography>Page: {page}</Typography>
        <Pagination count={10} page={page} onChange={handleChange} />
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
  title: 'Components/Navigation/Pagination',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'The Pagination component enables the user to select a specific page from a range of pages.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const PaginationControlled: Story = {
  name: 'Pagination Controlled',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
