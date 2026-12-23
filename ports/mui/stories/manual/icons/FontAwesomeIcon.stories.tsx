// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { colors, Icon, Stack } from '../../../src';
const { green } = colors;

import { loadCSS } from 'fg-loadcss';

const Demo = r2v(
  function FontAwesomeIcon() {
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
      <Stack direction="row" spacing={4} sx={{ alignItems: 'flex-end' }}>
        <Icon baseClassName="fas" className="fa-plus-circle" />
        <Icon baseClassName="fas" className="fa-plus-circle" color="primary" />
        <Icon
          baseClassName="fas"
          className="fa-plus-circle"
          sx={{ color: green[500] }}
        />
        <Icon baseClassName="fas" className="fa-plus-circle" fontSize="small" />
        <Icon
          baseClassName="fas"
          className="fa-plus-circle"
          sx={{ fontSize: 30 }}
        />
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

export const FontAwesomeIcon: Story = {
  name: 'Font Awesome Icon',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
