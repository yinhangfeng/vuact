// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { TextareaAutosize } from '../../../src';

const Demo = r2v(
  function MaxHeightTextarea() {
    return (
      <TextareaAutosize
        maxRows={4}
        aria-label="maximum height"
        placeholder="Maximum 4 rows"
        defaultValue="Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt
          ut labore et dolore magna aliqua."
        style={{ width: 200 }}
      />
    );
  } as any,
  {
    slotsTransformConfig: {
      default: { transformVNode: true, unwrapSingle: true },
    },
  }
);

const meta = {
  title: 'Components/Utils/Textarea Autosize',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'The Textarea Autosize component automatically adjusts its height to match the length of the content within.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const MaxHeightTextarea: Story = {
  name: 'Max Height Textarea',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
