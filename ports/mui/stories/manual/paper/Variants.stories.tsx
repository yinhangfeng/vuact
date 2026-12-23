// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Paper, Stack } from '../../../src';
import { styled } from '../../support/mui-support';

const DemoPaper = styled(Paper)(({ theme }) => ({
  width: 120,
  height: 120,
  padding: theme.spacing(2),
  ...theme.typography.body2,
  textAlign: 'center',
}));

const Demo = r2v(
  function Variants() {
    return (
      <Stack direction="row" spacing={2}>
        <DemoPaper variant="elevation">default variant</DemoPaper>
        <DemoPaper variant="outlined">outlined variant</DemoPaper>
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
  title: 'Components/Surfaces/Paper',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'The Paper component is a container for displaying content on an elevated surface.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Variants: Story = {
  name: 'Variants',
  parameters: { layout: 'fullscreen', muiDemo: { bg: true } },
  render: () => ({ setup: () => () => <Demo /> }),
};
