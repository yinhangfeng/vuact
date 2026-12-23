// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Box, Tab, TextField } from '../../../src';

import __r2v_TabContext from '@mui/lab/TabContext';
import __r2v_TabList from '@mui/lab/TabList';
import __r2v_TabPanel from '@mui/lab/TabPanel';
const TabContext = r2v(__r2v_TabContext, {
  slotsTransformConfig: {
    default: { transformVNode: true, unwrapSingle: true },
  },
}) as any;
const TabList = r2v(__r2v_TabList, {
  slotsTransformConfig: {
    default: { transformVNode: true, unwrapSingle: true },
  },
}) as any;
const TabPanel = r2v(__r2v_TabPanel, {
  slotsTransformConfig: {
    default: { transformVNode: true, unwrapSingle: true },
  },
}) as any;

const Demo = r2v(
  function KeepMountedLabTabs() {
    const [value, setValue] = React.useState('1');

    const handleChange = (event: React.SyntheticEvent, newValue: string) => {
      setValue(newValue);
    };

    return (
      <Box sx={{ width: '100%' }}>
        <TabContext value={value}>
          <TabList
            onChange={handleChange}
            aria-label="keep mounted tabs example"
            sx={{ borderBottom: 1, borderColor: 'divider' }}
          >
            <Tab label="Item One" value="1" />
            <Tab label="Item Two" value="2" />
          </TabList>
          <TabPanel value="1" keepMounted>
            <TextField label="Item One input" />
          </TabPanel>
          <TabPanel value="2" keepMounted>
            <TextField label="Item Two input" />
          </TabPanel>
        </TabContext>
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
  title: 'Components/Navigation/Tabs',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Tabs make it easy to explore and switch between different views.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const KeepMountedLabTabs: Story = {
  name: 'Keep Mounted Lab Tabs',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
