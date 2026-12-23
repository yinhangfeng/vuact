// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { Fragment } from 'vue';
import { r2v } from 'vuact';
import { Breadcrumbs, IconButton, Link, Menu, MenuItem } from '../../../src';
import { MoreHorizIcon } from '../../support/mui-icons';

const Demo = r2v(
  function CondensedWithMenu() {
    const [anchorEl, setAnchorEl] = React.useState<HTMLButtonElement | null>(
      null
    );
    const open = Boolean(anchorEl);

    const handleClick = (event: React.MouseEvent<HTMLButtonElement> | null) => {
      if (event) {
        setAnchorEl(event.currentTarget);
      }
    };

    const handleClose = () => {
      setAnchorEl(null);
    };

    return (
      <Fragment>
        <Menu
          anchorEl={anchorEl}
          open={open}
          onClose={handleClose}
          aria-labelledby="with-menu-demo-breadcrumbs"
        >
          <MenuItem onClick={handleClose}>Breadcrumb 2</MenuItem>
          <MenuItem onClick={handleClose}>Breadcrumb 3</MenuItem>
          <MenuItem onClick={handleClose}>Breadcrumb 4</MenuItem>
        </Menu>
        <Breadcrumbs aria-label="breadcrumbs">
          <Link color="primary" href="#condensed-with-menu">
            Breadcrumb 1
          </Link>
          <IconButton color="primary" size="small" onClick={handleClick}>
            <MoreHorizIcon />
          </IconButton>
          <Link color="primary" href="#condensed-with-menu">
            Breadcrumb 5
          </Link>
          <Link color="primary" href="#condensed-with-menu">
            Breadcrumb 6
          </Link>
        </Breadcrumbs>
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

export const CondensedWithMenu: Story = {
  name: 'Condensed With Menu',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
