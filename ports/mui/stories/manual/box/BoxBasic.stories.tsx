// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Box } from '../../../src';

const Demo = r2v(
  function BoxBasic() {
    return (
      <Box component="section" sx={{ p: 2, border: '1px dashed grey' }}>
        This Box renders as an HTML section element.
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
  title: 'Components/Layout/Box',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'The Box component is a generic, theme-aware container with access to CSS utilities from MUI System.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const BoxBasic: Story = {
  name: 'Box Basic',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
