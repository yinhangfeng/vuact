// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Alert, Stack } from '../../../src';

const Demo = r2v(
  function OutlinedAlerts() {
    return (
      <Stack sx={{ width: '100%' }} spacing={2}>
        <Alert variant="outlined" severity="success">
          This is an outlined success Alert.
        </Alert>
        <Alert variant="outlined" severity="info">
          This is an outlined info Alert.
        </Alert>
        <Alert variant="outlined" severity="warning">
          This is an outlined warning Alert.
        </Alert>
        <Alert variant="outlined" severity="error">
          This is an outlined error Alert.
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

export const OutlinedAlerts: Story = {
  name: 'Outlined Alerts',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
