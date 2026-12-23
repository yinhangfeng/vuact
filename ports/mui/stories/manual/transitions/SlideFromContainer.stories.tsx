// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Box, FormControlLabel, Paper, Slide, Switch } from '../../../src';
import { vueElementRef } from '../../support/mui-support';

const icon = (
  <Paper sx={{ m: 1, width: 100, height: 100 }} elevation={4}>
    <svg width="100" height="100">
      <Box
        component="polygon"
        points="0,100 50,00, 100,100"
        sx={(theme) => ({
          fill: theme.palette.common.white,
          stroke: theme.palette.divider,
          strokeWidth: 1,
        })}
      />
    </svg>
  </Paper>
);

const Demo = r2v(
  function SlideFromContainer() {
    const [checked, setChecked] = React.useState(false);
    const containerRef = React.useRef<HTMLElement>(null);

    const handleChange = () => {
      setChecked((prev) => !prev);
    };

    return (
      <Box
        sx={{
          width: 240,
          borderRadius: 2,
          border: '1px solid',
          borderColor: 'divider',
          backgroundColor: 'background.default',
        }}
      >
        <Box
          sx={{ p: 2, height: 200, overflow: 'hidden' }}
          ref={vueElementRef(containerRef)}
        >
          <FormControlLabel
            control={<Switch checked={checked} onChange={handleChange} />}
            label="Show from target"
          />
          <Slide in={checked} container={containerRef.current}>
            {icon}
          </Slide>
        </Box>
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
  title: 'Components/Utils/Transitions',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: 'Transitions help to make a UI expressive and easy to use.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const SlideFromContainer: Story = {
  name: 'Slide From Container',
  parameters: { layout: 'fullscreen', muiDemo: { bg: true } },
  render: () => ({ setup: () => () => <Demo /> }),
};
