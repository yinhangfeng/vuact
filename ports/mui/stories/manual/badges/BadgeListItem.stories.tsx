// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import {
  Badge,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Paper,
} from '../../../src';
import { DraftsIcon, InboxIcon, SendIcon } from '../../support/mui-icons';

const unreadMessagesCount = 4;

const Demo = r2v(
  function BadgeListItem() {
    return (
      <Paper variant="outlined" sx={{ width: 320, maxWidth: '100%' }}>
        <List component="nav" aria-label="mail folders" sx={{ py: 0 }}>
          <ListItemButton
            selected
            aria-current="page"
            aria-label={`Inbox, ${unreadMessagesCount} unread messages`}
          >
            <ListItemIcon>
              <Badge badgeContent={unreadMessagesCount} color="primary">
                <InboxIcon />
              </Badge>
            </ListItemIcon>
            <ListItemText primary="Inbox" />
          </ListItemButton>
          <ListItemButton>
            <ListItemIcon>
              <SendIcon />
            </ListItemIcon>
            <ListItemText primary="Sent" />
          </ListItemButton>
          <ListItemButton>
            <ListItemIcon>
              <DraftsIcon />
            </ListItemIcon>
            <ListItemText primary="Drafts" />
          </ListItemButton>
        </List>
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
  title: 'Components/Data Display/Badge',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Badge generates a small badge to the top-right of its child(ren).',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const BadgeListItem: Story = {
  name: 'Badge List Item',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
