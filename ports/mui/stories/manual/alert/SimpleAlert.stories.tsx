// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Alert } from '../../../src';
import { CheckIcon } from '../../support/mui-icons';

const Demo = r2v(
  function SimpleAlert() {
    return (
      <Alert icon={<CheckIcon fontSize="inherit" />} severity="success">
        Here is a gentle confirmation that your action was successful.
      </Alert>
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

export const SimpleAlert: Story = {
  name: 'Simple Alert',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
