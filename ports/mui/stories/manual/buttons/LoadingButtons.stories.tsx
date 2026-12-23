// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Button, Stack } from '../../../src';
import { SaveIcon } from '../../support/mui-icons';

const Demo = r2v(
  function LoadingButtons() {
    return (
      <Stack spacing={2}>
        <Stack direction="row" spacing={2}>
          <Button loading variant="outlined">
            Submit
          </Button>
          <Button loading loadingIndicator="Loading…" variant="outlined">
            Fetch data
          </Button>
          <Button
            loading
            loadingPosition="start"
            startIcon={<SaveIcon />}
            variant="outlined"
          >
            Save
          </Button>
        </Stack>
        <Button
          fullWidth
          loading
          loadingPosition="start"
          startIcon={<SaveIcon />}
          variant="outlined"
        >
          Full width
        </Button>
        <Button
          fullWidth
          loading
          loadingPosition="end"
          endIcon={<SaveIcon />}
          variant="outlined"
        >
          Full width
        </Button>
        <Stack direction="row" spacing={2}>
          <Button loading variant="outlined" loadingPosition="start">
            Submit
          </Button>
          <Button loading variant="outlined" loadingPosition="end">
            Submit
          </Button>
          <Button
            loading
            variant="outlined"
            loadingPosition="end"
            startIcon={<SaveIcon />}
          >
            Save
          </Button>
        </Stack>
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
  title: 'Components/Inputs/Button',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Buttons allow users to take actions, and make choices, with a single tap.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const LoadingButtons: Story = {
  name: 'Loading Buttons',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
