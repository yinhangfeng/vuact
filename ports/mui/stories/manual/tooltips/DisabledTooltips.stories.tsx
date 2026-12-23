// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Button, Tooltip } from '../../../src';

const Demo = r2v(
  function DisabledTooltips() {
    return (
      <Tooltip describeChild title="You don't have permission to do this">
        <span>
          <Button disabled>A Disabled Button</Button>
        </span>
      </Tooltip>
    );
  } as any,
  {
    slotsTransformConfig: {
      default: { transformVNode: true, unwrapSingle: true },
    },
  }
);

const meta = {
  title: 'Components/Data Display/Tooltip',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Tooltips display informative text when users hover over, focus on, or tap an element.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const DisabledTooltips: Story = {
  name: 'Disabled Tooltips',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
