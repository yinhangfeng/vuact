// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Alert, Stack } from '../../../src';
import {
  CheckCircleOutlinedIcon as CheckCircleOutlineIcon,
  CheckIcon,
} from '../../support/mui-icons';

const Demo = r2v(
  function IconAlerts() {
    return (
      <Stack sx={{ width: '100%' }} spacing={2}>
        <Alert icon={<CheckIcon fontSize="inherit" />} severity="success">
          This success Alert has a custom icon.
        </Alert>
        <Alert icon={false} severity="success">
          This success Alert has no icon.
        </Alert>
        <Alert
          iconMapping={{
            success: <CheckCircleOutlineIcon fontSize="inherit" />,
          }}
        >
          This success Alert uses `iconMapping` to override the default icon.
        </Alert>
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
  title: 'Components/Feedback/Alert',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Alerts display brief messages for the user without interrupting their use of the app.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const IconAlerts: Story = {
  name: 'Icon Alerts',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
