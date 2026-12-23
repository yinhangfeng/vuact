// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Badge, badgeClasses, IconButton } from '../../../src';
import { styled } from '../../support/mui-support';
import { ShoppingCartOutlinedIcon as ShoppingCartIcon } from '../../support/mui-icons';

const CartBadge = styled(Badge)`
  & .${badgeClasses.badge} {
    top: -12px;
    right: -6px;
  }
`;

const Demo = r2v(
  function IconButtonWithBadge() {
    return (
      <IconButton aria-label="view cart with 2 items">
        <ShoppingCartIcon fontSize="small" />
        <CartBadge badgeContent={2} color="primary" overlap="circular" />
      </IconButton>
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

export const IconButtonWithBadge: Story = {
  name: 'Icon Button With Badge',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
