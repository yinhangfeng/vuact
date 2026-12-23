// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Stack, ToggleButton, ToggleButtonGroup } from '../../../src';
import {
  FormatAlignCenterIcon,
  FormatAlignLeftIcon,
  FormatAlignRightIcon,
  LaptopIcon,
  PhoneAndroidIcon,
  TvIcon,
} from '../../support/mui-icons';

const Demo = r2v(
  function ToggleButtonNotEmpty() {
    const [alignment, setAlignment] = React.useState('left');
    const [devices, setDevices] = React.useState(() => ['phone']);

    const handleAlignment = (
      event: React.MouseEvent<HTMLElement>,
      newAlignment: string | null
    ) => {
      if (newAlignment !== null) {
        setAlignment(newAlignment);
      }
    };

    const handleDevices = (
      event: React.MouseEvent<HTMLElement>,
      newDevices: string[]
    ) => {
      if (newDevices.length) {
        setDevices(newDevices);
      }
    };

    return (
      <Stack direction="row" spacing={4}>
        <ToggleButtonGroup
          value={alignment}
          exclusive
          onChange={handleAlignment}
          aria-label="text alignment"
        >
          <ToggleButton value="left" aria-label="left aligned">
            <FormatAlignLeftIcon />
          </ToggleButton>
          <ToggleButton value="center" aria-label="centered">
            <FormatAlignCenterIcon />
          </ToggleButton>
          <ToggleButton value="right" aria-label="right aligned">
            <FormatAlignRightIcon />
          </ToggleButton>
        </ToggleButtonGroup>

        <ToggleButtonGroup
          value={devices}
          onChange={handleDevices}
          aria-label="device"
        >
          <ToggleButton value="laptop" aria-label="laptop">
            <LaptopIcon />
          </ToggleButton>
          <ToggleButton value="tv" aria-label="tv">
            <TvIcon />
          </ToggleButton>
          <ToggleButton value="phone" aria-label="phone">
            <PhoneAndroidIcon />
          </ToggleButton>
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

export const ToggleButtonNotEmpty: Story = {
  name: 'Toggle Button Not Empty',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
