// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { createTheme, useMediaQuery, useTheme } from '../../../src';
import { ThemeProvider } from '../../support/mui-support';

import type { Breakpoint, Theme } from '@mui/material/styles';

type BreakpointOrNull = Breakpoint | null;

/**
 * Be careful using this hook. It only works because the number of
 * breakpoints in theme is static. It will break once you change the number of
 * breakpoints. See https://legacy.reactjs.org/docs/hooks-rules.html#only-call-hooks-at-the-top-level
 */
function useWidth() {
  const theme: Theme = useTheme();
  const keys: readonly Breakpoint[] = [...theme.breakpoints.keys].reverse();
  return (
    keys.reduce((output: BreakpointOrNull, key: Breakpoint) => {
      // TODO: uncomment once we enable eslint-plugin-react-compiler // eslint-disable-next-line react-compiler/react-compiler -- useMediaQuery is called inside callback
      // eslint-disable-next-line react-hooks/rules-of-hooks
      const matches = useMediaQuery(theme.breakpoints.up(key));
      return !output && matches ? key : output;
    }, null) || 'xs'
  );
}

const MyComponent = r2v(
  function MyComponent() {
    const width = useWidth();
    return <span>{`width: ${width}`}</span>;
  } as any,
  {
    slotsTransformConfig: {
      default: { transformVNode: true, unwrapSingle: true },
    },
  }
);

const theme = createTheme();

const Demo = r2v(
  function UseWidth() {
    return (
      <ThemeProvider theme={theme}>
        <MyComponent />
      </ThemeProvider>
    );
  } as any,
  {
    slotsTransformConfig: {
      default: { transformVNode: true, unwrapSingle: true },
    },
  }
);

const meta = {
  title: 'Components/Utils/useMediaQuery',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'This React hook listens for matches to a CSS media query. It allows the rendering of components based on whether the query matches or not.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const UseWidth: Story = {
  name: 'Use Width',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
