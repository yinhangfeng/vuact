// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Button, SnackbarContent, Stack } from '../../../src';

const action = (
  <Button color="secondary" size="small">
    lorem ipsum dolorem
  </Button>
);

const Demo = r2v(
  function LongTextSnackbar() {
    return (
      <Stack spacing={2} sx={{ maxWidth: 600 }}>
        <SnackbarContent message="I love snacks." action={action} />
        <SnackbarContent
          message={
            'I love candy. I love cookies. I love cupcakes. \
          I love cheesecake. I love chocolate.'
          }
        />
        <SnackbarContent
          message="I love candy. I love cookies. I love cupcakes."
          action={action}
        />
        <SnackbarContent
          message={
            'I love candy. I love cookies. I love cupcakes. \
          I love cheesecake. I love chocolate.'
          }
          action={action}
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
  title: 'Components/Feedback/Snackbar',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Snackbars (also known as toasts) are used for brief notifications of processes that have been or will be performed.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const LongTextSnackbar: Story = {
  name: 'Long Text Snackbar',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
