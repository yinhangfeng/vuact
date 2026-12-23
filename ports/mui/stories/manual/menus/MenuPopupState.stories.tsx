// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { Fragment } from 'vue';
import { r2v } from 'vuact';
import { Button, Menu, MenuItem } from '../../../src';

import __r2v_PopupState, {
  bindTrigger,
  bindMenu,
} from 'material-ui-popup-state';
const PopupState = r2v(__r2v_PopupState, {
  slotsTransformConfig: {
    default: { transformVNode: true, unwrapSingle: true },
  },
}) as any;

const Demo = r2v(
  function MenuPopupState() {
    return (
      <PopupState variant="popover" popupId="demo-popup-menu">
        {(popupState) => (
          <Fragment>
            <Button variant="contained" {...bindTrigger(popupState)}>
              Dashboard
            </Button>
            <Menu {...bindMenu(popupState)}>
              <MenuItem onClick={popupState.close}>Profile</MenuItem>
              <MenuItem onClick={popupState.close}>My account</MenuItem>
              <MenuItem onClick={popupState.close}>Logout</MenuItem>
            </Menu>
          </Fragment>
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
  title: 'Components/Navigation/Menu',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: 'Menus display a list of choices on temporary surfaces.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const MenuPopupState: Story = {
  name: 'Menu Popup State',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
