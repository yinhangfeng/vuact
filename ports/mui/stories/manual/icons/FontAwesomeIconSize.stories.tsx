// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Chip, createTheme, Icon, Stack } from '../../../src';
import { ThemeProvider } from '../../support/mui-support';
import { PhoneIcon as MdPhone } from '../../support/mui-icons';

import { loadCSS } from 'fg-loadcss';

const theme = createTheme({
  colorSchemes: { light: true, dark: true },
  components: {
    MuiIcon: {
      styleOverrides: {
        root: {
          // Match 24px = 3 * 2 + 1.125 * 16
          boxSizing: 'content-box',
          padding: 3,
          fontSize: '1.125rem',
        },
      },
    },
  },
});

const Demo = r2v(
  function FontAwesomeIconSize() {
    React.useEffect(() => {
      const href = 'https://use.fontawesome.com/releases/v5.14.0/css/all.css';
      if (document.querySelector(`link[href="${href}"]`)) {
        return undefined;
      }

      const node = loadCSS(
        href,
        // Inject before JSS
        (document.querySelector('#font-awesome-css') ||
          document.head.firstChild) as HTMLElement
      );

      return () => {
        node.parentNode!.removeChild(node);
      };
    }, []);

    return (
      <Stack direction="row" spacing={2}>
        <ThemeProvider theme={theme}>
          <Chip icon={<MdPhone />} label="Call me" />
          <Chip icon={<Icon className="fas fa-phone-alt" />} label="Call me" />
        </ThemeProvider>
      </Stack>
    );
  } as any,
  {
    slotsTransformConfig: {
      default: { transformVNode: true, unwrapSingle: true },
    },
  }
);

const meta = {
  title: 'Components/Data Display/Icons',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: 'Guidance and suggestions for using icons with Material UI.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const FontAwesomeIconSize: Story = {
  name: 'Font Awesome Icon Size',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
