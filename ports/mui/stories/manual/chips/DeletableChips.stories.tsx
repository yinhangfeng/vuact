// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Chip, Stack } from '../../../src';

const Demo = r2v(
  function DeletableChips() {
    const handleDelete = () => {
      console.info('You clicked the delete icon.');
    };

    return (
      <Stack direction="row" spacing={1}>
        <Chip label="Deletable" onDelete={handleDelete} />
        <Chip label="Deletable" variant="outlined" onDelete={handleDelete} />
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

export const DeletableChips: Story = {
  name: 'Deletable Chips',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
