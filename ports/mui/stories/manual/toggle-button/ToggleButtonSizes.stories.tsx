// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Stack, ToggleButton, ToggleButtonGroup } from '../../../src';
import {
  FormatAlignCenterIcon,
  FormatAlignJustifyIcon,
  FormatAlignLeftIcon,
  FormatAlignRightIcon,
} from '../../support/mui-icons';

const Demo = r2v(
  function ToggleButtonSizes() {
    const [alignment, setAlignment] = React.useState('left');

    const handleChange = (
      event: React.MouseEvent<HTMLElement>,
      newAlignment: string
    ) => {
      setAlignment(newAlignment);
    };

    const children = [
      <ToggleButton value="left" key="left">
        <FormatAlignLeftIcon />
      </ToggleButton>,
      <ToggleButton value="center" key="center">
        <FormatAlignCenterIcon />
      </ToggleButton>,
      <ToggleButton value="right" key="right">
        <FormatAlignRightIcon />
      </ToggleButton>,
      <ToggleButton value="justify" key="justify">
        <FormatAlignJustifyIcon />
      </ToggleButton>,
    ];

    const control = {
      value: alignment,
      onChange: handleChange,
      exclusive: true,
    };

    return (
      <Stack spacing={2} sx={{ alignItems: 'center' }}>
        <ToggleButtonGroup size="small" {...control} aria-label="Small sizes">
          {children}
        </ToggleButtonGroup>
        <ToggleButtonGroup {...control} aria-label="Medium sizes">
          {children}
        </ToggleButtonGroup>
        <ToggleButtonGroup size="large" {...control} aria-label="Large sizes">
          {children}
        </ToggleButtonGroup>
      </Stack>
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

export const ToggleButtonSizes: Story = {
  name: 'Toggle Button Sizes',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
