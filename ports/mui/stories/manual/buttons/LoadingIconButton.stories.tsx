// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { IconButton, Tooltip } from '../../../src';
import { ShoppingCartIcon } from '../../support/mui-icons';

const Demo = r2v(
  function LoadingIconButton() {
    const [loading, setLoading] = React.useState(false);
    React.useEffect(() => {
      const timeout = setTimeout(() => {
        setLoading(false);
      }, 2000);
      return () => clearTimeout(timeout);
    });
    return (
      <Tooltip title="Click to see loading">
        <IconButton onClick={() => setLoading(true)} loading={loading}>
          <ShoppingCartIcon />
        </IconButton>
      </Tooltip>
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

export const LoadingIconButton: Story = {
  name: 'Loading Icon Button',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
