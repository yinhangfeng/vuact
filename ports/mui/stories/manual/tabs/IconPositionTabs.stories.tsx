// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Tab, Tabs } from '../../../src';
import {
  FavoriteIcon,
  PersonPinIcon,
  PhoneIcon,
  PhoneMissedIcon,
} from '../../support/mui-icons';

const Demo = r2v(
  function IconPositionTabs() {
    const [value, setValue] = React.useState(0);

    const handleChange = (event: React.SyntheticEvent, newValue: number) => {
      setValue(newValue);
    };

    return (
      <Tabs
        value={value}
        onChange={handleChange}
        aria-label="icon position tabs example"
      >
        <Tab icon={<PhoneIcon />} label="top" />
        <Tab icon={<PhoneMissedIcon />} iconPosition="start" label="start" />
        <Tab icon={<FavoriteIcon />} iconPosition="end" label="end" />
        <Tab icon={<PersonPinIcon />} iconPosition="bottom" label="bottom" />
      </Tabs>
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

export const IconPositionTabs: Story = {
  name: 'Icon Position Tabs',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
