// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { Fragment } from 'vue';
import { r2v } from 'vuact';
import {
  AppBar,
  Box,
  Button,
  Container,
  CssBaseline,
  Fade,
  IconButton,
  Paper,
  Stack,
  Toolbar,
  Unstable_TrapFocus as TrapFocus,
  Typography,
} from '../../../src';
import { MenuIcon } from '../../support/mui-icons';

const Demo = r2v(
  function CookiesBanner() {
    const [bannerOpen, setBannerOpen] = React.useState(true);

    const closeBanner = () => {
      setBannerOpen(false);
    };

    return (
      <Fragment>
        <CssBaseline />
        <AppBar position="fixed" component="nav">
          <Toolbar>
            <IconButton
              size="large"
              edge="start"
              color="inherit"
              aria-label="menu"
            >
              <MenuIcon />
            </IconButton>
          </Toolbar>
        </AppBar>
        <Container component="main" sx={{ pt: 3 }}>
          <Toolbar />
          <Typography sx={{ marginBottom: 2 }}>
            Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do
            eiusmod tempor incididunt ut labore et dolore magna aliqua. Rhoncus
            dolor purus non enim praesent elementum facilisis leo vel. Risus at
            ultrices mi tempus imperdiet.
          </Typography>
          <Typography sx={{ marginBottom: 2 }}>
            Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do
            eiusmod tempor incididunt ut labore et dolore magna aliqua. Rhoncus
            dolor purus non enim praesent elementum facilisis leo vel. Risus at
            ultrices mi tempus imperdiet.
          </Typography>
        </Container>
        <TrapFocus open disableAutoFocus disableEnforceFocus>
          <Fade appear={false} in={bannerOpen}>
            <Paper
              role="dialog"
              aria-modal="false"
              aria-label="Cookie banner"
              square
              variant="outlined"
              tabIndex={-1}
              sx={{
                position: 'fixed',
                bottom: 0,
                left: 0,
                right: 0,
                m: 0,
                p: 2,
                borderWidth: 0,
                borderTopWidth: 1,
              }}
            >
              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                sx={{ justifyContent: 'space-between', gap: 2 }}
              >
                <Box
                  sx={{
                    flexShrink: 1,
                    alignSelf: { xs: 'flex-start', sm: 'center' },
                  }}
                >
                  <Typography sx={{ fontWeight: 'bold' }}>
                    This website uses cookies
                  </Typography>
                  <Typography variant="body2">
                    example.com relies on cookies to improve your experience.
                  </Typography>
                </Box>
                <Stack
                  direction={{
                    xs: 'row-reverse',
                    sm: 'row',
                  }}
                  sx={{
                    gap: 2,
                    flexShrink: 0,
                    alignSelf: { xs: 'flex-end', sm: 'center' },
                  }}
                >
                  <Button
                    size="small"
                    onClick={closeBanner}
                    variant="contained"
                  >
                    Allow all
                  </Button>
                  <Button size="small" onClick={closeBanner}>
                    Reject all
                  </Button>
                </Stack>
              </Stack>
            </Paper>
          </Fade>
        </TrapFocus>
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
  title: 'Components/Feedback/Dialog',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Dialogs inform users about a task and can contain critical information, require decisions, or involve multiple tasks.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const CookiesBanner: Story = {
  name: 'Cookies Banner',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
