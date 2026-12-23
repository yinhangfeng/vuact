// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import {
  ListItemIcon,
  MenuItem,
  MenuList,
  Paper,
  Typography,
} from '../../../src';
import {
  DraftsIcon,
  PriorityHighIcon,
  SendIcon,
} from '../../support/mui-icons';

const Demo = r2v(
  function TypographyMenu() {
    return (
      <Paper sx={{ width: 230 }}>
        <MenuList>
          <MenuItem>
            <ListItemIcon>
              <SendIcon fontSize="small" />
            </ListItemIcon>
            <Typography variant="inherit">A short message</Typography>
          </MenuItem>
          <MenuItem>
            <ListItemIcon>
              <PriorityHighIcon fontSize="small" />
            </ListItemIcon>
            <Typography variant="inherit">
              A very long text that overflows
            </Typography>
          </MenuItem>
          <MenuItem>
            <ListItemIcon>
              <DraftsIcon fontSize="small" />
            </ListItemIcon>
            <Typography variant="inherit" noWrap>
              A very long text that overflows
            </Typography>
          </MenuItem>
        </MenuList>
      </Paper>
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

export const TypographyMenu: Story = {
  name: 'Typography Menu',
  parameters: { layout: 'fullscreen', muiDemo: { bg: true } },
  render: () => ({ setup: () => () => <Demo /> }),
};
