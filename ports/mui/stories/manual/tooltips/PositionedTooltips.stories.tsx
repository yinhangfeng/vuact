// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Box, Button, Stack, Tooltip } from '../../../src';

const Demo = r2v(
  function PositionedTooltips() {
    return (
      <Box sx={{ width: 500 }}>
        <Stack direction="row" sx={{ justifyContent: 'center' }}>
          <Tooltip describeChild title="Add" placement="top-start">
            <Button>top-start</Button>
          </Tooltip>
          <Tooltip describeChild title="Add" placement="top">
            <Button>top</Button>
          </Tooltip>
          <Tooltip describeChild title="Add" placement="top-end">
            <Button>top-end</Button>
          </Tooltip>
        </Stack>
        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
          <Stack direction="column" sx={{ alignItems: 'flex-start' }}>
            <Tooltip describeChild title="Add" placement="left-start">
              <Button>left-start</Button>
            </Tooltip>
            <Tooltip describeChild title="Add" placement="left">
              <Button>left</Button>
            </Tooltip>
            <Tooltip describeChild title="Add" placement="left-end">
              <Button>left-end</Button>
            </Tooltip>
          </Stack>
          <Stack direction="column" sx={{ alignItems: 'flex-end' }}>
            <Tooltip describeChild title="Add" placement="right-start">
              <Button>right-start</Button>
            </Tooltip>
            <Tooltip describeChild title="Add" placement="right">
              <Button>right</Button>
            </Tooltip>
            <Tooltip describeChild title="Add" placement="right-end">
              <Button>right-end</Button>
            </Tooltip>
          </Stack>
        </Box>
        <Stack direction="row" sx={{ justifyContent: 'center' }}>
          <Tooltip title="Add" placement="bottom-start">
            <Button>bottom-start</Button>
          </Tooltip>
          <Tooltip title="Add" placement="bottom">
            <Button>bottom</Button>
          </Tooltip>
          <Tooltip title="Add" placement="bottom-end">
            <Button>bottom-end</Button>
          </Tooltip>
        </Stack>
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

export const PositionedTooltips: Story = {
  name: 'Positioned Tooltips',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
