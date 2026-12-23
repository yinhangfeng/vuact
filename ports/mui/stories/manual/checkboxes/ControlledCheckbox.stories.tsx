// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Checkbox } from '../../../src';

const Demo = r2v(
  function ControlledCheckbox() {
    const [checked, setChecked] = React.useState(true);

    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      setChecked(event.target.checked);
    };

    return (
      <Checkbox
        checked={checked}
        onChange={handleChange}
        slotProps={{
          input: { 'aria-label': 'controlled' },
        }}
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
  title: 'Components/Inputs/Checkbox',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Checkboxes allow the user to select one or more items from a set.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const ControlledCheckbox: Story = {
  name: 'Controlled Checkbox',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
