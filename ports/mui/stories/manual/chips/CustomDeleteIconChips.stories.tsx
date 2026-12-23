// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Chip, Stack } from '../../../src';
import { DeleteIcon, DoneIcon } from '../../support/mui-icons';

const Demo = r2v(
  function CustomDeleteIconChips() {
    const handleClick = () => {
      console.info('You clicked the Chip.');
    };

    const handleDelete = () => {
      console.info('You clicked the delete icon.');
    };

    return (
      <Stack direction="row" spacing={1}>
        <Chip
          label="Custom delete icon"
          onClick={handleClick}
          onDelete={handleDelete}
          deleteIcon={<DoneIcon />}
        />
        <Chip
          label="Custom delete icon"
          onClick={handleClick}
          onDelete={handleDelete}
          deleteIcon={<DeleteIcon />}
          variant="outlined"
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

export const CustomDeleteIconChips: Story = {
  name: 'Custom Delete Icon Chips',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
