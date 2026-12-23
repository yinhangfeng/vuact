// @ts-nocheck -- 页面级 story，对应 MUI 官方 InitColorSchemeScript 文档页（官方页面无 {{"demo"}} 块）。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Box, Paper, Typography } from '../../../src';
import { HighlightedCode } from '../../support/HighlightedCode';

const basicCode = `<InitColorSchemeScript attribute="data" />`;

const optionsCode = `<InitColorSchemeScript attribute="class" />
<InitColorSchemeScript attribute="[data-theme='%s']" />
<InitColorSchemeScript attribute=".mode-%s" />
<InitColorSchemeScript defaultMode="dark" />`;

const PagePreview = r2v(
  function InitColorSchemeScriptPage() {
    return (
      <Box sx={{ p: 3, maxWidth: 880 }}>
        <Typography variant="h4" gutterBottom>
          InitColorSchemeScript
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
          Eliminates dark mode flickering in server-side-rendered applications
          by running a tiny script before React hydrates and attaching the
          user&apos;s color scheme attribute.
        </Typography>
        <Paper variant="outlined" sx={{ p: 2, mb: 2 }}>
          <Typography variant="subtitle2" gutterBottom>
            Basics
          </Typography>
          <HighlightedCode code={basicCode} language="jsx" />
        </Paper>
        <Paper variant="outlined" sx={{ p: 2 }}>
          <Typography variant="subtitle2" gutterBottom>
            Customization
          </Typography>
          <HighlightedCode code={optionsCode} language="jsx" />
        </Paper>
        <Typography
          variant="caption"
          display="block"
          color="text.secondary"
          sx={{ mt: 2 }}
        >
          Storybook preview: the script is intentionally shown as documentation
          snippets rather than injected into the docs iframe, so the Storybook
          theme/color-mode controls are not modified.
        </Typography>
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
  title: 'Components/Utils/InitColorSchemeScript',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'The InitColorSchemeScript component eliminates dark mode flickering in server-side-rendered applications.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Basic: Story = {
  name: 'Basics',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <PagePreview /> }),
};
