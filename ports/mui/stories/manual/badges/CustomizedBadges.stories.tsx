// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import {
  Avatar,
  Badge,
  List,
  ListItemAvatar,
  ListItemButton,
  ListItemText,
  Paper,
} from '../../../src';
import { styled } from '../../support/mui-support';

type ContactStatus = 'online' | 'offline';

const statusLabels: Record<ContactStatus, string> = {
  online: 'Online',
  offline: 'Offline',
};

const contacts = [
  { name: 'Remy Sharp', initials: 'R', status: 'online' },
  { name: 'Travis Howard', initials: 'T', status: 'offline' },
  { name: 'Cindy Baker', initials: 'C', status: 'online' },
] as const;

const ContactStatusBadge = styled(Badge, {
  shouldForwardProp: (prop) => prop !== 'status',
})<{ status: ContactStatus }>(({ theme, status }) => {
  const themePalette = (theme.vars ?? theme).palette;
  const offlineBadgeColor = theme.vars
    ? theme.vars.palette.Avatar.defaultBg
    : theme.palette.grey[400];

  return {
    '& .MuiBadge-badge': {
      height: 10,
      minWidth: 10,
      border: `1px solid ${themePalette.grey[300]}`,
      boxShadow: `0 0 0 2px ${themePalette.background.paper}`,
      ...(status === 'offline' && {
        backgroundColor: offlineBadgeColor,
        ...(theme.vars
          ? {}
          : theme.applyStyles('dark', {
              backgroundColor: theme.palette.grey[600],
            })),
      }),
    },
  };
});

const Demo = r2v(
  function CustomizedBadges() {
    return (
      <Paper variant="outlined" sx={{ width: 320, maxWidth: '100%' }}>
        <List component="nav" aria-label="contacts" sx={{ py: 0 }}>
          {contacts.map((contact) => {
            const statusLabel = statusLabels[contact.status];

            return (
              <ListItemButton
                key={contact.name}
                aria-label={`${contact.name}, ${contact.status}`}
              >
                <ListItemAvatar>
                  <ContactStatusBadge
                    status={contact.status}
                    color={contact.status === 'online' ? 'success' : 'default'}
                    variant="dot"
                    overlap="circular"
                    anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                  >
                    <Avatar>{contact.initials}</Avatar>
                  </ContactStatusBadge>
                </ListItemAvatar>
                <ListItemText primary={contact.name} secondary={statusLabel} />
              </ListItemButton>
            );
          })}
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

export const CustomizedBadges: Story = {
  name: 'Customized Badges',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
