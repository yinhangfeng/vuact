// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Alert, AlertTitle, Stack } from '../../../src';

const Demo = r2v(
  function DescriptionAlerts() {
    return (
      <Stack sx={{ width: '100%' }} spacing={2}>
        <Alert severity="success">
          <AlertTitle>Success</AlertTitle>
          This is a success Alert with an encouraging title.
        </Alert>
        <Alert severity="info">
          <AlertTitle>Info</AlertTitle>
          This is an info Alert with an informative title.
        </Alert>
        <Alert severity="warning">
          <AlertTitle>Warning</AlertTitle>
          This is a warning Alert with a cautious title.
        </Alert>
        <Alert severity="error">
          <AlertTitle>Error</AlertTitle>
          This is an error Alert with a scary title.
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

export const DescriptionAlerts: Story = {
  name: 'Description Alerts',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
