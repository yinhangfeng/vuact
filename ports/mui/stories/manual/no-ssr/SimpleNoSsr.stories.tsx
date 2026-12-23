// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Box, NoSsr } from '../../../src';

const Demo = r2v(
  function SimpleNoSsr() {
    return (
      <div>
        <Box
          sx={{ p: 2, bgcolor: 'primary.main', color: 'primary.contrastText' }}
        >
          Server and Client
        </Box>
        <NoSsr>
          <Box
            sx={{
              p: 2,
              bgcolor: 'secondary.main',
              color: 'secondary.contrastText',
            }}
          >
            Client only
          </Box>
        </NoSsr>
      </div>
    );
  } as any,
  {
    slotsTransformConfig: {
      default: { transformVNode: true, unwrapSingle: true },
    },
  }
);

const meta = {
  title: 'Components/Utils/No SSR',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'The No-SSR component defers the rendering of children components from the server to the client.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const SimpleNoSsr: Story = {
  name: 'Simple No Ssr',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
