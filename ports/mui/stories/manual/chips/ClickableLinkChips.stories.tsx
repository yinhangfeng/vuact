// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Chip, Stack } from '../../../src';

const Demo = r2v(
  function ClickableLinkChips() {
    return (
      <Stack direction="row" spacing={1}>
        <Chip
          label="Clickable Link"
          component="a"
          href="#basic-chip"
          clickable
        />
        <Chip
          label="Clickable Link"
          component="a"
          href="#basic-chip"
          variant="outlined"
          clickable
        />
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
  title: 'Components/Data Display/Chip',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Chips are compact elements that represent an input, attribute, or action.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const ClickableLinkChips: Story = {
  name: 'Clickable Link Chips',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
