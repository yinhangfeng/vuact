// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { Fragment } from 'vue';
import { r2v } from 'vuact';
import { Button } from '../../../src';

import type { VariantType } from 'notistack';
import {
  SnackbarProvider as __r2v_SnackbarProvider,
  useSnackbar,
} from 'notistack';
const SnackbarProvider = r2v(__r2v_SnackbarProvider, {
  slotsTransformConfig: {
    default: { transformVNode: true, unwrapSingle: true },
  },
}) as any;

const MyApp = r2v(
  function MyApp() {
    const { enqueueSnackbar } = useSnackbar();

    const handleClick = () => {
      enqueueSnackbar('I love snacks.');
    };

    const handleClickVariant = (variant: VariantType) => () => {
      // variant could be success, error, warning, info, or default
      enqueueSnackbar('This is a success message!', { variant });
    };

    return (
      <Fragment>
        <Button onClick={handleClick}>Show snackbar</Button>
        <Button onClick={handleClickVariant('success')}>
          Show success snackbar
        </Button>
      </Fragment>
    );
  } as any,
  {
    slotsTransformConfig: {
      default: { transformVNode: true, unwrapSingle: true },
    },
  }
);

const Demo = r2v(
  function IntegrationNotistack() {
    return (
      <SnackbarProvider maxSnack={3}>
        <MyApp />
      </SnackbarProvider>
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

export const IntegrationNotistack: Story = {
  name: 'Integration Notistack',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
