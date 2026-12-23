// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Box, Tooltip } from '../../../src';
import { vueElementRef } from '../../support/mui-support';

import type { Instance } from '@popperjs/core';

const Demo = r2v(
  function AnchorElTooltips() {
    const positionRef = React.useRef<{ x: number; y: number }>({
      x: 0,
      y: 0,
    });
    const popperRef = React.useRef<Instance>(null);
    const areaRef = React.useRef<HTMLDivElement>(null);

    const handleMouseMove = (event: React.MouseEvent) => {
      positionRef.current = { x: event.clientX, y: event.clientY };

      if (popperRef.current != null) {
        popperRef.current.update();
      }
    };

    return (
      <Tooltip
        describeChild
        title="Add"
        placement="top"
        arrow
        slotProps={{
          popper: {
            popperRef,
            anchorEl: {
              getBoundingClientRect: () => {
                return new DOMRect(
                  positionRef.current.x,
                  areaRef.current!.getBoundingClientRect().y,
                  0,
                  0
                );
              },
            },
          },
        }}
      >
        <Box
          ref={vueElementRef(areaRef)}
          onMouseMove={handleMouseMove}
          sx={{ bgcolor: 'primary.main', color: 'primary.contrastText', p: 2 }}
        >
          Hover
        </Box>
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

export const AnchorElTooltips: Story = {
  name: 'Anchor El Tooltips',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
