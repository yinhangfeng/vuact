// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { ToggleButton, ToggleButtonGroup } from '../../../src';
import {
  ViewListIcon,
  ViewModuleIcon,
  ViewQuiltIcon,
} from '../../support/mui-icons';

const Demo = r2v(
  function VerticalToggleButtons() {
    const [view, setView] = React.useState('list');

    const handleChange = (
      event: React.MouseEvent<HTMLElement>,
      nextView: string
    ) => {
      setView(nextView);
    };

    return (
      <ToggleButtonGroup
        orientation="vertical"
        value={view}
        exclusive
        onChange={handleChange}
      >
        <ToggleButton value="list" aria-label="list">
          <ViewListIcon />
        </ToggleButton>
        <ToggleButton value="module" aria-label="module">
          <ViewModuleIcon />
        </ToggleButton>
        <ToggleButton value="quilt" aria-label="quilt">
          <ViewQuiltIcon />
        </ToggleButton>
      </ToggleButtonGroup>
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

export const VerticalToggleButtons: Story = {
  name: 'Vertical Toggle Buttons',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
