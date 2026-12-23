// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Pagination, Stack } from '../../../src';

const Demo = r2v(
  function PaginationButtons() {
    return (
      <Stack spacing={2}>
        <Pagination count={10} showFirstButton showLastButton />
        <Pagination count={10} hidePrevButton hideNextButton />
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

export const PaginationButtons: Story = {
  name: 'Pagination Buttons',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
