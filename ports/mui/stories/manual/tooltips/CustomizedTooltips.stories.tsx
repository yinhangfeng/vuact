// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { Fragment } from 'vue';
import { r2v } from 'vuact';
import { Button, Tooltip, tooltipClasses, Typography } from '../../../src';
import { styled } from '../../support/mui-support';

import type { TooltipProps } from '@mui/material/Tooltip';

const LightTooltip = styled(({ className, ...props }: TooltipProps) => (
  <Tooltip describeChild {...props} classes={{ popper: className }} />
))(({ theme }) => ({
  [`& .${tooltipClasses.tooltip}`]: {
    backgroundColor: theme.palette.common.white,
    color: 'rgba(0, 0, 0, 0.87)',
    boxShadow: theme.shadows[1],
    fontSize: 11,
  },
}));

const BootstrapTooltip = styled(({ className, ...props }: TooltipProps) => (
  <Tooltip describeChild {...props} arrow classes={{ popper: className }} />
))(({ theme }) => ({
  [`& .${tooltipClasses.arrow}`]: {
    color: theme.palette.common.black,
  },
  [`& .${tooltipClasses.tooltip}`]: {
    backgroundColor: theme.palette.common.black,
  },
}));

const HtmlTooltip = styled(({ className, ...props }: TooltipProps) => (
  <Tooltip describeChild {...props} classes={{ popper: className }} />
))(({ theme }) => ({
  [`& .${tooltipClasses.tooltip}`]: {
    backgroundColor: '#f5f5f9',
    color: 'rgba(0, 0, 0, 0.87)',
    maxWidth: 220,
    fontSize: theme.typography.pxToRem(12),
    border: '1px solid #dadde9',
  },
}));

const Demo = r2v(
  function CustomizedTooltips() {
    return (
      <div>
        <LightTooltip title="Add">
          <Button>Light</Button>
        </LightTooltip>
        <BootstrapTooltip title="Add">
          <Button>Bootstrap</Button>
        </BootstrapTooltip>
        <HtmlTooltip
          title={
            <Fragment>
              <Typography
                sx={{
                  color: 'inherit',
                }}
              >
                Tooltip with HTML
              </Typography>
              <em>{"And here's"}</em> <b>{'some'}</b> <u>{'amazing content'}</u>
              . {"It's very engaging. Right?"}
            </Fragment>
          }
        >
          <Button>HTML</Button>
        </HtmlTooltip>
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
  title: 'Components/Data Display/Tooltip',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Tooltips display informative text when users hover over, focus on, or tap an element.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const CustomizedTooltips: Story = {
  name: 'Customized Tooltips',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
