// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import {
  Badge,
  FormControlLabel,
  IconButton,
  Stack,
  Switch,
} from '../../../src';
import { MailIcon } from '../../support/mui-icons';

const unreadMessagesCount = 4;

const Demo = r2v(
  function BadgeVisibility() {
    const [invisible, setInvisible] = React.useState(false);

    const handleBadgeVisibility = () => {
      setInvisible((previousInvisible) => !previousInvisible);
    };

    return (
      <Stack direction="row" spacing={3} sx={{ alignItems: 'center' }}>
        <IconButton
          aria-label={
            invisible
              ? 'open inbox'
              : `open inbox, ${unreadMessagesCount} unread messages`
          }
        >
          <Badge
            color="secondary"
            badgeContent={unreadMessagesCount}
            invisible={invisible}
          >
            <MailIcon />
          </Badge>
        </IconButton>
        <FormControlLabel
          control={
            <Switch checked={!invisible} onChange={handleBadgeVisibility} />
          }
          label="Show unread count"
        />
      </Stack>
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

export const BadgeVisibility: Story = {
  name: 'Badge Visibility',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
