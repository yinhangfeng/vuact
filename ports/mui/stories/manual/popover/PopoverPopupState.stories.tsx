// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Button, Popover, Typography } from '../../../src';

import __r2v_PopupState, {
  bindTrigger,
  bindPopover,
} from 'material-ui-popup-state';
const PopupState = r2v(__r2v_PopupState, {
  slotsTransformConfig: {
    default: { transformVNode: true, unwrapSingle: true },
  },
}) as any;

const Demo = r2v(
  function PopoverPopupState() {
    return (
      <PopupState variant="popover" popupId="demo-popup-popover">
        {(popupState) => (
          <div>
            <Button variant="contained" {...bindTrigger(popupState)}>
              Open Popover
            </Button>
            <Popover
              {...bindPopover(popupState)}
              anchorOrigin={{
                vertical: 'bottom',
                horizontal: 'center',
              }}
              transformOrigin={{
                vertical: 'top',
                horizontal: 'center',
              }}
            >
              <Typography sx={{ p: 2 }}>The content of the Popover.</Typography>
            </Popover>
          </div>
        )}
      </PopupState>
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

export const PopoverPopupState: Story = {
  name: 'Popover Popup State',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
