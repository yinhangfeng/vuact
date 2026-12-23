// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Divider, List, ListItem, ListItemText } from '../../../src';

const style = {
  p: 0,
  width: '100%',
  maxWidth: 360,
  borderRadius: 2,
  border: '1px solid',
  borderColor: 'divider',
  backgroundColor: 'background.paper',
};

const Demo = r2v(
  function ListDividers() {
    return (
      <List sx={style} aria-label="mailbox folders">
        <ListItem>
          <ListItemText primary="Inbox" />
        </ListItem>
        <Divider component="li" />
        <ListItem>
          <ListItemText primary="Drafts" />
        </ListItem>
        <Divider component="li" />
        <ListItem>
          <ListItemText primary="Trash" />
        </ListItem>
        <Divider component="li" />
        <ListItem>
          <ListItemText primary="Spam" />
        </ListItem>
      </List>
    );
  } as any,
  {
    slotsTransformConfig: {
      default: { transformVNode: true, unwrapSingle: true },
    },
  }
);

const meta = {
  title: 'Components/Data Display/Divider',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'The Divider component provides a thin, unobtrusive line for grouping elements to reinforce visual hierarchy.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const ListDividers: Story = {
  name: 'List Dividers',
  parameters: { layout: 'fullscreen', muiDemo: { bg: true } },
  render: () => ({ setup: () => () => <Demo /> }),
};
