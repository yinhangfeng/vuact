// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import {
  Box,
  createTheme,
  Divider,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Paper,
  Tooltip,
} from '../../../src';
import { styled, ThemeProvider } from '../../support/mui-support';
import {
  ArrowRightIcon as ArrowRight,
  DnsIcon as Dns,
  HomeIcon as Home,
  KeyboardArrowDownIcon as KeyboardArrowDown,
  PeopleIcon as People,
  PermMediaIcon as PermMedia,
  PublicIcon as Public,
  SettingsIcon as Settings,
} from '../../support/mui-icons';

const data = [
  { icon: <People />, label: 'Authentication' },
  { icon: <Dns />, label: 'Database' },
  { icon: <PermMedia />, label: 'Storage' },
  { icon: <Public />, label: 'Hosting' },
];

const FireNav = styled(List)<{ component?: React.ElementType }>({
  '& .MuiListItemButton-root': {
    paddingLeft: 24,
    paddingRight: 24,
  },
  '& .MuiListItemIcon-root': {
    minWidth: 0,
    marginRight: 16,
  },
  '& .MuiSvgIcon-root': {
    fontSize: 20,
  },
});

const Demo = r2v(
  function CustomizedList() {
    const [open, setOpen] = React.useState(true);
    return (
      <Box sx={{ display: 'flex' }}>
        <ThemeProvider
          theme={createTheme({
            components: {
              MuiListItemButton: {
                defaultProps: {
                  disableTouchRipple: true,
                },
              },
            },
            palette: {
              mode: 'dark',
              primary: { main: 'rgb(102, 157, 246)' },
              background: { paper: 'rgb(5, 30, 52)' },
            },
          })}
        >
          <Paper elevation={0} sx={{ maxWidth: 256 }}>
            <FireNav component="nav" disablePadding>
              <ListItemButton component="a" href="#customized-list">
                <ListItemIcon sx={{ fontSize: 20 }}>🔥</ListItemIcon>
                <ListItemText
                  sx={{ my: 0 }}
                  primary="Firebash"
                  slotProps={{
                    primary: {
                      sx: {
                        fontSize: 20,
                        fontWeight: 'medium',
                        letterSpacing: 0,
                      },
                    },
                  }}
                />
              </ListItemButton>
              <Divider />
              <ListItem component="div" disablePadding>
                <ListItemButton sx={{ height: 56 }}>
                  <ListItemIcon>
                    <Home color="primary" />
                  </ListItemIcon>
                  <ListItemText
                    primary="Project Overview"
                    slotProps={{
                      primary: {
                        color: 'primary',
                        sx: { fontWeight: 'medium' },
                        variant: 'body2',
                      },
                    }}
                  />
                </ListItemButton>
                <Tooltip title="Project Settings">
                  <IconButton
                    size="large"
                    sx={{
                      '& svg': {
                        color: 'rgba(255,255,255,0.8)',
                        transition: '0.2s',
                        transform: 'translateX(0) rotate(0)',
                      },
                      '&:hover, &:focus': {
                        bgcolor: 'unset',
                        '& svg:first-of-type': {
                          transform: 'translateX(-4px) rotate(-20deg)',
                        },
                        '& svg:last-of-type': {
                          right: 0,
                          opacity: 1,
                        },
                      },
                      '&::after': {
                        content: '""',
                        position: 'absolute',
                        height: '80%',
                        display: 'block',
                        left: 0,
                        width: '1px',
                        bgcolor: 'divider',
                      },
                    }}
                  >
                    <Settings />
                    <ArrowRight
                      sx={{ position: 'absolute', right: 4, opacity: 0 }}
                    />
                  </IconButton>
                </Tooltip>
              </ListItem>
              <Divider />
              <Box
                sx={[
                  open
                    ? {
                        bgcolor: 'rgba(71, 98, 130, 0.2)',
                      }
                    : {
                        bgcolor: null,
                      },
                  open
                    ? {
                        pb: 2,
                      }
                    : {
                        pb: 0,
                      },
                ]}
              >
                <ListItemButton
                  alignItems="flex-start"
                  onClick={() => setOpen(!open)}
                  sx={[
                    {
                      px: 3,
                      pt: 2.5,
                    },
                    open
                      ? {
                          pb: 0,
                        }
                      : {
                          pb: 2.5,
                        },
                    open
                      ? {
                          '&:hover, &:focus': {
                            '& svg': {
                              opacity: 1,
                            },
                          },
                        }
                      : {
                          '&:hover, &:focus': {
                            '& svg': {
                              opacity: 0,
                            },
                          },
                        },
                  ]}
                >
                  <ListItemText
                    primary="Build"
                    secondary="Authentication, Firestore Database, Realtime Database, Storage, Hosting, Functions, and Machine Learning"
                    slotProps={{
                      primary: {
                        sx: {
                          fontSize: 15,
                          fontWeight: 'medium',
                          lineHeight: '20px',
                          mb: '2px',
                        },
                      },
                      secondary: {
                        noWrap: true,
                        sx: {
                          fontSize: 12,
                          lineHeight: '16px',
                          color: open
                            ? 'rgba(0,0,0,0)'
                            : 'rgba(255,255,255,0.5)',
                        },
                      },
                    }}
                    sx={{ my: 0 }}
                  />
                  <KeyboardArrowDown
                    sx={[
                      {
                        mr: -1,
                        opacity: 0,
                        transition: '0.2s',
                      },
                      open
                        ? {
                            transform: 'rotate(-180deg)',
                          }
                        : {
                            transform: 'rotate(0)',
                          },
                    ]}
                  />
                </ListItemButton>
                {open &&
                  data.map((item) => (
                    <ListItemButton
                      key={item.label}
                      sx={{
                        py: 0,
                        minHeight: 32,
                        color: 'rgba(255,255,255,.8)',
                      }}
                    >
                      <ListItemIcon sx={{ color: 'inherit' }}>
                        {item.icon}
                      </ListItemIcon>
                      <ListItemText
                        primary={item.label}
                        slotProps={{
                          primary: {
                            sx: { fontSize: 14, fontWeight: 'medium' },
                          },
                        }}
                      />
                    </ListItemButton>
                  ))}
              </Box>
            </FireNav>
          </Paper>
        </ThemeProvider>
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
  title: 'Components/Data Display/Lists',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: 'Lists are continuous, vertical indexes of text or images.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const CustomizedList: Story = {
  name: 'Customized List',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
