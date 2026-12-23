// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Box, ClickAwayListener, Portal } from '../../../src';

import type { SxProps } from '@mui/system';

const Demo = r2v(
  function PortalClickAway() {
    const [open, setOpen] = React.useState(false);

    const handleClick = () => {
      setOpen((prev) => !prev);
    };

    const handleClickAway = () => {
      setOpen(false);
    };

    const styles: SxProps = {
      position: 'fixed',
      width: 200,
      top: '50%',
      left: '50%',
      transform: 'translate(-50%, -50%)',
      border: '1px solid',
      p: 1,
      bgcolor: 'background.paper',
    };

    return (
      <ClickAwayListener onClickAway={handleClickAway}>
        <div>
          <button type="button" onClick={handleClick}>
            Open menu dropdown
          </button>
          {open ? (
            <Portal>
              <Box sx={styles}>
                Click me, I will stay visible until you click outside.
              </Box>
            </Portal>
          ) : null}
        </div>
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

export const PortalClickAway: Story = {
  name: 'Portal Click Away',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
