// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import {
  Box,
  Breadcrumbs,
  Collapse,
  Link,
  List,
  ListItemButton,
  ListItemText,
  Typography,
} from '../../../src';
import {
  ExpandLessIcon as ExpandLess,
  ExpandMoreIcon as ExpandMore,
} from '../../support/mui-icons';

import type { LinkProps } from '@mui/material/Link';

import type { ListItemProps } from '@mui/material/ListItem';

import {
  Route as __r2v_Route,
  Routes as __r2v_Routes,
  MemoryRouter as __r2v_MemoryRouter,
  Link as RouterLink,
  useLocation,
} from 'react-router';
const Route = r2v(__r2v_Route, {
  slotsTransformConfig: {
    default: { transformVNode: true, unwrapSingle: true },
  },
}) as any;
const Routes = r2v(__r2v_Routes, {
  slotsTransformConfig: {
    default: { transformVNode: true, unwrapSingle: true },
  },
}) as any;
const MemoryRouter = r2v(__r2v_MemoryRouter, {
  slotsTransformConfig: {
    default: { transformVNode: true, unwrapSingle: true },
  },
}) as any;

interface ListItemLinkProps extends ListItemProps {
  to: string;
  open?: boolean;
}

const breadcrumbNameMap: { [key: string]: string } = {
  '/inbox': 'Inbox',
  '/inbox/important': 'Important',
  '/trash': 'Trash',
  '/spam': 'Spam',
  '/drafts': 'Drafts',
};

const ListItemLink = r2v(
  function ListItemLink(props: ListItemLinkProps) {
    const { to, open, ...other } = props;
    const primary = breadcrumbNameMap[to];

    let icon = null;
    if (open != null) {
      icon = open ? <ExpandLess /> : <ExpandMore />;
    }

    return (
      <li>
        <ListItemButton component={RouterLink as any} to={to} {...other}>
          <ListItemText primary={primary} />
          {icon}
        </ListItemButton>
      </li>
    );
  } as any,
  {
    slotsTransformConfig: {
      default: { transformVNode: true, unwrapSingle: true },
    },
  }
);

interface LinkRouterProps extends LinkProps {
  to: string;
  replace?: boolean;
}

const LinkRouter = r2v(
  function LinkRouter(props: LinkRouterProps) {
    return <Link {...props} component={RouterLink as any} />;
  } as any,
  {
    slotsTransformConfig: {
      default: { transformVNode: true, unwrapSingle: true },
    },
  }
);

const Page = r2v(
  function Page() {
    const location = useLocation();
    const pathnames = location.pathname.split('/').filter((x) => x);

    return (
      <Breadcrumbs aria-label="breadcrumb">
        <LinkRouter underline="hover" color="inherit" to="/">
          Home
        </LinkRouter>
        {pathnames.map((value, index) => {
          const last = index === pathnames.length - 1;
          const to = `/${pathnames.slice(0, index + 1).join('/')}`;

          return last ? (
            <Typography key={to} sx={{ color: 'text.primary' }}>
              {breadcrumbNameMap[to]}
            </Typography>
          ) : (
            <LinkRouter underline="hover" color="inherit" to={to} key={to}>
              {breadcrumbNameMap[to]}
            </LinkRouter>
          );
        })}
      </Breadcrumbs>
    );
  } as any,
  {
    slotsTransformConfig: {
      default: { transformVNode: true, unwrapSingle: true },
    },
  }
);

const Demo = r2v(
  function RouterBreadcrumbs() {
    const [open, setOpen] = React.useState(true);

    const handleClick = () => {
      setOpen((prevOpen) => !prevOpen);
    };

    return (
      <MemoryRouter initialEntries={['/inbox']} initialIndex={0}>
        <Box sx={{ display: 'flex', flexDirection: 'column', width: 360 }}>
          <Routes>
            <Route path="*" element={<Page />} />
          </Routes>
          <Box
            sx={{ bgcolor: 'background.paper', mt: 1 }}
            component="nav"
            aria-label="mailbox folders"
          >
            <List>
              <ListItemLink to="/inbox" open={open} onClick={handleClick} />
              <Collapse component="li" in={open} timeout="auto" unmountOnExit>
                <List disablePadding>
                  <ListItemLink sx={{ pl: 4 }} to="/inbox/important" />
                </List>
              </Collapse>
              <ListItemLink to="/trash" />
              <ListItemLink to="/spam" />
            </List>
          </Box>
        </Box>
      </MemoryRouter>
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

export const RouterBreadcrumbs: Story = {
  name: 'Router Breadcrumbs',
  parameters: { layout: 'fullscreen', muiDemo: { bg: true } },
  render: () => ({ setup: () => () => <Demo /> }),
};
