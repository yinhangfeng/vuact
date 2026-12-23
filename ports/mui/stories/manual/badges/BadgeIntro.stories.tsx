// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Badge, IconButton } from '../../../src';
import { MailIcon } from '../../support/mui-icons';

const maxVisibleNotifications = 99;
const unreadNotificationsCount = 100;

function getUnreadNotificationsLabel(count: number) {
  if (count === 0) {
    return 'show no unread notifications';
  }
  if (count > maxVisibleNotifications) {
    return `show more than ${maxVisibleNotifications} unread notifications`;
  }
  return `show ${count} unread notification${count === 1 ? '' : 's'}`;
}

const Demo = r2v(
  function BadgeIntro() {
    const label = getUnreadNotificationsLabel(unreadNotificationsCount);

    return (
      <IconButton aria-label={label}>
        <Badge
          badgeContent={unreadNotificationsCount}
          color="secondary"
          max={maxVisibleNotifications}
        >
          <MailIcon />
        </Badge>
      </IconButton>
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

export const BadgeIntro: Story = {
  name: 'Badge Intro',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
