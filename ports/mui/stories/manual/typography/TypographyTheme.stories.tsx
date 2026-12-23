// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { styled } from '../../support/mui-support';

const Div = styled('div')(({ theme }) => ({
  ...theme.typography.button,
  backgroundColor: (theme.vars || theme).palette.background.paper,
  padding: theme.spacing(1),
}));

const Demo = r2v(
  function TypographyTheme() {
    return <Div>{"This div's text looks like that of a button."}</Div>;
  } as any,
  {
    slotsTransformConfig: {
      default: { transformVNode: true, unwrapSingle: true },
    },
  }
);

const meta = {
  title: 'Components/Data Display/Typography',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Use typography to present your design and content as clearly and efficiently as possible.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const TypographyTheme: Story = {
  name: 'Typography Theme',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
