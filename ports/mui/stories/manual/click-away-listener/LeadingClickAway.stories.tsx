// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Box, ClickAwayListener } from '../../../src';

import type { SxProps } from '@mui/system';

const Demo = r2v(
  function LeadingClickAway() {
    const [open, setOpen] = React.useState(false);

    const handleClick = () => {
      setOpen((prev) => !prev);
    };

    const handleClickAway = () => {
      setOpen(false);
    };

    const styles: SxProps = {
      position: 'absolute',
      top: 28,
      right: 0,
      left: 0,
      zIndex: 1,
      border: '1px solid',
      p: 1,
      bgcolor: 'background.paper',
    };

    return (
      <ClickAwayListener
        mouseEvent="onMouseDown"
        touchEvent="onTouchStart"
        onClickAway={handleClickAway}
      >
        <Box sx={{ position: 'relative' }}>
          <button type="button" onClick={handleClick}>
            Open menu dropdown
          </button>
          {open ? (
            <Box sx={styles}>
              Click me, I will stay visible until you click outside.
            </Box>
          ) : null}
        </Box>
      </ClickAwayListener>
    );
  } as any,
  {
    slotsTransformConfig: {
      default: { transformVNode: true, unwrapSingle: true },
    },
  }
);

const meta = {
  title: 'Components/Utils/Click-Away Listener',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'The Click-Away Listener component detects when a click event happens outside of its child element.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const LeadingClickAway: Story = {
  name: 'Leading Click Away',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
