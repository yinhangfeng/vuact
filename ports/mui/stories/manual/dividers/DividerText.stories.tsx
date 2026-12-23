// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Chip, Divider } from '../../../src';
import { styled } from '../../support/mui-support';

const Root = styled('div')(({ theme }) => ({
  width: '100%',
  ...theme.typography.body2,
  color: (theme.vars || theme).palette.text.secondary,
  '& > :not(style) ~ :not(style)': {
    marginTop: theme.spacing(2),
  },
}));

const Demo = r2v(
  function DividerText() {
    const content = (
      <p>{`Lorem ipsum dolor sit amet, consectetur adipiscing elit.`}</p>
    );

    return (
      <Root>
        {content}
        <Divider>CENTER</Divider>
        {content}
        <Divider textAlign="left">LEFT</Divider>
        {content}
        <Divider textAlign="right">RIGHT</Divider>
        {content}
        <Divider>
          <Chip label="Chip" size="small" />
        </Divider>
        {content}
      </Root>
    );
  } as any,
  {
    slotsTransformConfig: {
      default: { transformVNode: true, unwrapSingle: true },
    },
  }
);

const meta = {
  title: 'Components/Data Display/Divider',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'The Divider component provides a thin, unobtrusive line for grouping elements to reinforce visual hierarchy.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const DividerText: Story = {
  name: 'Divider Text',
  parameters: { layout: 'fullscreen', muiDemo: { bg: true } },
  render: () => ({ setup: () => () => <Demo /> }),
};
