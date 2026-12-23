// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Box, Button, ButtonGroup } from '../../../src';

const buttons = [
  <Button key="one">One</Button>,
  <Button key="two">Two</Button>,
  <Button key="three">Three</Button>,
];

const Demo = r2v(
  function GroupSizesColors() {
    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          '& > *': {
            m: 1,
          },
        }}
      >
        <ButtonGroup size="small" aria-label="Small button group">
          {buttons}
        </ButtonGroup>
        <ButtonGroup color="secondary" aria-label="Medium-sized button group">
          {buttons}
        </ButtonGroup>
        <ButtonGroup size="large" aria-label="Large button group">
          {buttons}
        </ButtonGroup>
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
  title: 'Components/Inputs/Button Group',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'The ButtonGroup component can be used to group related buttons.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const GroupSizesColors: Story = {
  name: 'Group Sizes Colors',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
