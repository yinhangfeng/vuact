// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Box, Link } from '../../../src';

const preventDefault = (event: React.SyntheticEvent) => event.preventDefault();

const Demo = r2v(
  function Links() {
    return (
      <Box
        sx={{
          typography: 'body1',
          '& > :not(style) ~ :not(style)': {
            ml: 2,
          },
        }}
        onClick={preventDefault}
      >
        <Link href="#">Link</Link>
        <Link href="#" color="inherit">
          {'color="inherit"'}
        </Link>
        <Link href="#" variant="body2">
          {'variant="body2"'}
        </Link>
      </Box>
    );
  } as any,
  {
    slotsTransformConfig: {
      default: { transformVNode: true, unwrapSingle: true },
    },
  }
);

const meta = {
  title: 'Components/Navigation/Link',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'The Link component allows you to easily customize anchor elements with your theme colors and typography styles.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Links: Story = {
  name: 'Links',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
