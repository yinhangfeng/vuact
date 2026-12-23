// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Button, Fade, Paper, Popper, Typography } from '../../../src';

import __r2v_PopupState, {
  bindToggle,
  bindPopper,
} from 'material-ui-popup-state';
const PopupState = r2v(__r2v_PopupState, {
  slotsTransformConfig: {
    default: { transformVNode: true, unwrapSingle: true },
  },
}) as any;

const Demo = r2v(
  function PopperPopupState() {
    return (
      <PopupState variant="popper" popupId="demo-popup-popper">
        {(popupState) => (
          <div>
            <Button variant="contained" {...bindToggle(popupState)}>
              Toggle Popper
            </Button>
            <Popper {...bindPopper(popupState)} transition>
              {({ TransitionProps }) => (
                <Fade {...TransitionProps} timeout={350}>
                  <Paper>
                    <Typography sx={{ p: 2 }}>
                      The content of the Popper.
                    </Typography>
                  </Paper>
                </Fade>
              )}
            </Popper>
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
  title: 'Components/Utils/Popper',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          "A Popper can be used to display some content on top of another. It's an alternative to react-popper.",
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const PopperPopupState: Story = {
  name: 'Popper Popup State',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
