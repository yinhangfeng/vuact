// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { Fragment } from 'vue';
import { r2v } from 'vuact';
import {
  AppBar,
  Box,
  Container,
  CssBaseline,
  Slide,
  Toolbar,
  Typography,
  useScrollTrigger,
} from '../../../src';

interface Props {
  window?: () => Window;
}

const HideOnScroll = r2v(
  function HideOnScroll(props: Props) {
    const { window } = props;
    const trigger = useScrollTrigger({
      target: window ? window() : undefined,
    });

    return (
      <Slide appear={false} direction="down" in={!trigger}>
        <AppBar>
          <Toolbar>
            <Typography variant="h6" component="div">
              Scroll to hide App bar
            </Typography>
          </Toolbar>
        </AppBar>
      </Slide>
    );
  } as any,
  {
    slotsTransformConfig: {
      default: { transformVNode: true, unwrapSingle: true },
    },
  }
);

const Demo = r2v(
  function HideAppBar(props: Props) {
    return (
      <Fragment>
        <CssBaseline />
        <HideOnScroll {...props} />
        <Toolbar />
        <Container>
          <Box sx={{ my: 2 }}>
            {[...new Array(12)]
              .map(
                () => `Cras mattis consectetur purus sit amet fermentum.
Cras justo odio, dapibus ac facilisis in, egestas eget quam.
Morbi leo risus, porta ac consectetur ac, vestibulum at eros.
Praesent commodo cursus magna, vel scelerisque nisl consectetur et.`
              )
              .join('\n')}
          </Box>
        </Container>
      </Fragment>
    );
  } as any,
  {
    slotsTransformConfig: {
      default: { transformVNode: true, unwrapSingle: true },
    },
  }
);

const meta = {
  title: 'Components/Surfaces/App Bar',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'The App Bar displays information and actions relating to the current screen.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const HideAppBar: Story = {
  name: 'Hide App Bar',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
