// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { Fragment } from 'vue';
import { r2v } from 'vuact';
import { Box, Container, CssBaseline } from '../../../src';

const Demo = r2v(
  function SimpleContainer() {
    return (
      <Fragment>
        <CssBaseline />
        <Container maxWidth="sm">
          <Box sx={{ bgcolor: '#cfe8fc', height: '100vh' }} />
        </Container>
      </Fragment>
    );
  } as any,
  {
    slotsTransformConfig: {
      default: { transformVNode: true, unwrapSingle: true },
    },
  }
);

const meta = {
  title: 'Components/Layout/Container',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          "The container centers your content horizontally. It's the most basic layout element.",
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const SimpleContainer: Story = {
  name: 'Simple Container',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
