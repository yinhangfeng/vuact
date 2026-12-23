// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Button, Fade, Grow, Slide, Snackbar } from '../../../src';

import type { SlideProps } from '@mui/material/Slide';

import type { GrowProps } from '@mui/material/Grow';

import type { TransitionProps } from '@mui/material/transitions';

const SlideTransition = r2v(
  function SlideTransition(props: SlideProps) {
    return <Slide {...props} direction="up" />;
  } as any,
  {
    slotsTransformConfig: {
      default: { transformVNode: true, unwrapSingle: true },
    },
  }
);

const GrowTransition = r2v(
  function GrowTransition(props: GrowProps) {
    return <Grow {...props} />;
  } as any,
  {
    slotsTransformConfig: {
      default: { transformVNode: true, unwrapSingle: true },
    },
  }
);

const Demo = r2v(
  function TransitionsSnackbar() {
    const [state, setState] = React.useState<{
      open: boolean;
      Transition: React.ComponentType<
        TransitionProps & {
          children: React.ReactElement<any, any>;
        }
      >;
    }>({
      open: false,
      Transition: Fade,
    });

    const handleClick =
      (
        Transition: React.ComponentType<
          TransitionProps & {
            children: React.ReactElement<any, any>;
          }
        >
      ) =>
      () => {
        setState({
          open: true,
          Transition,
        });
      };

    const handleClose = () => {
      setState({
        ...state,
        open: false,
      });
    };

    return (
      <div>
        <Button onClick={handleClick(GrowTransition)}>Grow Transition</Button>
        <Button onClick={handleClick(Fade)}>Fade Transition</Button>
        <Button onClick={handleClick(SlideTransition)}>Slide Transition</Button>
        <Snackbar
          open={state.open}
          onClose={handleClose}
          slots={{ transition: state.Transition }}
          message="I love snacks"
          key={state.Transition.name}
          autoHideDuration={1200}
        />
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
  title: 'Components/Feedback/Snackbar',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Snackbars (also known as toasts) are used for brief notifications of processes that have been or will be performed.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const TransitionsSnackbar: Story = {
  name: 'Transitions Snackbar',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
