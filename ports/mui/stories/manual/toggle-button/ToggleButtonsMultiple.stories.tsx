// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { ToggleButton, ToggleButtonGroup } from '../../../src';
import {
  ArrowDropDownIcon,
  FormatBoldIcon,
  FormatColorFillIcon,
  FormatItalicIcon,
  FormatUnderlinedIcon,
} from '../../support/mui-icons';

const Demo = r2v(
  function ToggleButtonsMultiple() {
    const [formats, setFormats] = React.useState(() => ['bold', 'italic']);

    const handleFormat = (
      event: React.MouseEvent<HTMLElement>,
      newFormats: string[]
    ) => {
      setFormats(newFormats);
    };

    return (
      <ToggleButtonGroup
        value={formats}
        onChange={handleFormat}
        aria-label="text formatting"
      >
        <ToggleButton value="bold" aria-label="bold">
          <FormatBoldIcon />
        </ToggleButton>
        <ToggleButton value="italic" aria-label="italic">
          <FormatItalicIcon />
        </ToggleButton>
        <ToggleButton value="underlined" aria-label="underlined">
          <FormatUnderlinedIcon />
        </ToggleButton>
        <ToggleButton value="color" aria-label="color" disabled>
          <FormatColorFillIcon />
          <ArrowDropDownIcon />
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

export const ToggleButtonsMultiple: Story = {
  name: 'Toggle Buttons Multiple',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
