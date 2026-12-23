// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Paper, Popover, Typography } from '../../../src';

import type { PopoverProps } from '@mui/material/Popover';

const Demo = r2v(
  function VirtualElementPopover() {
    const [open, setOpen] = React.useState(false);
    const [anchorEl, setAnchorEl] =
      React.useState<PopoverProps['anchorEl']>(null);

    const handleClose = () => {
      setOpen(false);
    };

    const handleMouseUp = () => {
      const selection = window.getSelection();

      // Skip if selection has a length of 0
      if (!selection || selection.anchorOffset === selection.focusOffset) {
        return;
      }

      const getBoundingClientRect = () => {
        return selection.getRangeAt(0).getBoundingClientRect();
      };

      setOpen(true);

      setAnchorEl({ getBoundingClientRect, nodeType: 1 });
    };

    const id = open ? 'virtual-element-popover' : undefined;

    return (
      <div>
        <Typography aria-describedby={id} onMouseUp={handleMouseUp}>
          Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nullam ipsum
          purus, bibendum sit amet vulputate eget, porta semper ligula. Donec
          bibendum vulputate erat, ac fringilla mi finibus nec. Donec ac dolor
          sed dolor porttitor blandit vel vel purus. Fusce vel malesuada ligula.
          Nam quis vehicula ante, eu finibus est. Proin ullamcorper fermentum
          orci, quis finibus massa. Nunc lobortis, massa ut rutrum ultrices,
          metus metus finibus ex, sit amet facilisis neque enim sed neque.
          Quisque accumsan metus vel maximus consequat. Suspendisse lacinia
          tellus a libero volutpat maximus.
        </Typography>
        <Popover
          id={id}
          open={open}
          anchorEl={anchorEl}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
          onClose={handleClose}
          disableAutoFocus
        >
          <Paper>
            <Typography sx={{ p: 2 }}>The content of the Popover.</Typography>
          </Paper>
        </Popover>
      </div>
    );
  } as any,
  {
    slotsTransformConfig: {
      default: { transformVNode: true, unwrapSingle: true },
    },
  }
);

const meta = {
  title: 'Components/Utils/Popover',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'A Popover can be used to display some content on top of another.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const VirtualElementPopover: Story = {
  name: 'Virtual Element Popover',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
