// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Button, Tooltip, tooltipClasses } from '../../../src';
import { styled } from '../../support/mui-support';

import type { TooltipProps } from '@mui/material/Tooltip';

const CustomWidthTooltip = styled(({ className, ...props }: TooltipProps) => (
  <Tooltip describeChild {...props} classes={{ popper: className }} />
))({
  [`& .${tooltipClasses.tooltip}`]: {
    maxWidth: 500,
  },
});

const NoMaxWidthTooltip = styled(({ className, ...props }: TooltipProps) => (
  <Tooltip describeChild {...props} classes={{ popper: className }} />
))({
  [`& .${tooltipClasses.tooltip}`]: {
    maxWidth: 'none',
  },
});

const longText = `
Aliquam eget finibus ante, non facilisis lectus. Sed vitae dignissim est, vel aliquam tellus.
Praesent non nunc mollis, fermentum neque at, semper arcu.
Nullam eget est sed sem iaculis gravida eget vitae justo.
`;

const Demo = r2v(
  function VariableWidth() {
    return (
      <div>
        <Tooltip describeChild title={longText}>
          <Button sx={{ m: 1 }}>Default Width [300px]</Button>
        </Tooltip>
        <CustomWidthTooltip title={longText}>
          <Button sx={{ m: 1 }}>Custom Width [500px]</Button>
        </CustomWidthTooltip>
        <NoMaxWidthTooltip title={longText}>
          <Button sx={{ m: 1 }}>No wrapping</Button>
        </NoMaxWidthTooltip>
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

export const VariableWidth: Story = {
  name: 'Variable Width',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
