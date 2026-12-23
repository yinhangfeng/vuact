// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Button, ButtonGroup } from '../../../src';
import { SaveIcon } from '../../support/mui-icons';

const Demo = r2v(
  function LoadingButtonGroup() {
    return (
      <ButtonGroup variant="outlined" aria-label="Loading button group">
        <Button>Submit</Button>
        <Button>Fetch data</Button>
        <Button loading loadingPosition="start" startIcon={<SaveIcon />}>
          Save
        </Button>
      </ButtonGroup>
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

export const LoadingButtonGroup: Story = {
  name: 'Loading Button Group',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
