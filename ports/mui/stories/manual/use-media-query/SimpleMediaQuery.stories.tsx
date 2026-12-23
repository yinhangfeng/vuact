// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { useMediaQuery } from '../../../src';

const Demo = r2v(
  function SimpleMediaQuery() {
    const matches = useMediaQuery('(min-width:600px)');

    return <span>{`(min-width:600px) matches: ${matches}`}</span>;
  } as any,
  {
    slotsTransformConfig: {
      default: { transformVNode: true, unwrapSingle: true },
    },
  }
);

const meta = {
  title: 'Components/Utils/useMediaQuery',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'This React hook listens for matches to a CSS media query. It allows the rendering of components based on whether the query matches or not.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const SimpleMediaQuery: Story = {
  name: 'Simple Media Query',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
