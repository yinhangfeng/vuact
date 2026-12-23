// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Backdrop, Button, CircularProgress } from '../../../src';

const Demo = r2v(
  function SimpleBackdrop() {
    const [open, setOpen] = React.useState(false);
    const handleClose = () => {
      setOpen(false);
    };
    const handleOpen = () => {
      setOpen(true);
    };

    return (
      <div>
        <Button onClick={handleOpen}>Show backdrop</Button>
        <Backdrop
          sx={(theme) => ({ color: '#fff', zIndex: theme.zIndex.drawer + 1 })}
          open={open}
          onClick={handleClose}
        >
          <CircularProgress color="inherit" />
        </Backdrop>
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
  title: 'Components/Feedback/Backdrop',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          "The Backdrop component narrows the user's focus to a particular element on the screen.",
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const SimpleBackdrop: Story = {
  name: 'Simple Backdrop',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
