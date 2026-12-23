// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Breadcrumbs, Link } from '../../../src';

function handleClick(event: React.MouseEvent<HTMLDivElement, MouseEvent>) {
  event.preventDefault();
  console.info('You clicked a breadcrumb.');
}

const Demo = r2v(
  function ActiveLastBreadcrumb() {
    return (
      <div role="presentation" onClick={handleClick}>
        <Breadcrumbs aria-label="breadcrumb">
          <Link underline="hover" color="inherit" href="/">
            MUI
          </Link>
          <Link
            underline="hover"
            color="inherit"
            href="/material-ui/getting-started/installation/"
          >
            Core
          </Link>
          <Link
            underline="hover"
            href="/material-ui/react-breadcrumbs/"
            aria-current="page"
            sx={{
              color: 'text.primary',
            }}
          >
            Breadcrumbs
          </Link>
        </Breadcrumbs>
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
  title: 'Components/Navigation/Breadcrumbs',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          "A breadcrumbs is a list of links that help visualize a page's location within a site's hierarchical structure, it allows navigation up to any of the ancestors.",
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const ActiveLastBreadcrumb: Story = {
  name: 'Active Last Breadcrumb',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
