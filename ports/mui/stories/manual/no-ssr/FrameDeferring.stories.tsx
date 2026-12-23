// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { Fragment } from 'vue';
import { r2v } from 'vuact';
import { Box, NoSsr } from '../../../src';

const LargeTree = r2v(
  function LargeTree(): any {
    return Array.from(new Array(5000)).map((_, index) => (
      <span key={index}>.</span>
    ));
  } as any,
  {
    slotsTransformConfig: {
      default: { transformVNode: true, unwrapSingle: true },
    },
  }
);

const Demo = r2v(
  function FrameDeferring() {
    const [state, setState] = React.useState({
      open: false,
      defer: false,
    });

    return (
      <div>
        <button
          type="button"
          onClick={() =>
            setState({
              open: !state.open,
              defer: false,
            })
          }
        >
          {'Render NoSsr defer="false"'}
        </button>
        <br />
        <button
          type="button"
          onClick={() =>
            setState({
              open: !state.open,
              defer: true,
            })
          }
        >
          {'Render NoSsr defer="true"'}
        </button>
        <br />
        <br />
        <Box sx={{ width: 300, display: 'flex', flexWrap: 'wrap' }}>
          {state.open ? (
            <Fragment>
              <div>Outside NoSsr</div>
              <NoSsr defer={state.defer}>
                .....Inside NoSsr
                <LargeTree />
              </NoSsr>
            </Fragment>
          ) : null}
        </Box>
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
  title: 'Components/Utils/No SSR',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'The No-SSR component defers the rendering of children components from the server to the client.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const FrameDeferring: Story = {
  name: 'Frame Deferring',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
