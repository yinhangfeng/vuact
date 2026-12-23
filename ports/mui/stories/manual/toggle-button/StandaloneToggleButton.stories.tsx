// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { ToggleButton } from '../../../src';
import { CheckIcon } from '../../support/mui-icons';

const Demo = r2v(
  function StandaloneToggleButton() {
    const [selected, setSelected] = React.useState(false);

    return (
      <ToggleButton
        value="check"
        selected={selected}
        onChange={() => setSelected((prevSelected) => !prevSelected)}
        aria-label="mark as done"
      >
        <CheckIcon />
      </ToggleButton>
    );
  } as any,
  {
    slotsTransformConfig: {
      default: { transformVNode: true, unwrapSingle: true },
    },
  }
);

const meta = {
  title: 'Components/Inputs/Toggle Button',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: 'A Toggle Button can be used to group related options.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const StandaloneToggleButton: Story = {
  name: 'Standalone Toggle Button',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
