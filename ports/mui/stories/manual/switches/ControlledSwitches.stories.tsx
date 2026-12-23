// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Switch } from '../../../src';

const Demo = r2v(
  function ControlledSwitches() {
    const [checked, setChecked] = React.useState(true);

    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      setChecked(event.target.checked);
    };

    return (
      <Switch
        checked={checked}
        onChange={handleChange}
        slotProps={{ input: { 'aria-label': 'controlled' } }}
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
  title: 'Components/Inputs/Switch',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: 'Switches toggle the state of a single setting on or off.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const ControlledSwitches: Story = {
  name: 'Controlled Switches',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
