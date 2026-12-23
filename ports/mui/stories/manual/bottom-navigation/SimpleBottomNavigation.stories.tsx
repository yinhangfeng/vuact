// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { BottomNavigation, BottomNavigationAction, Box } from '../../../src';
import {
  FavoriteIcon,
  LocationOnIcon,
  RestoreIcon,
} from '../../support/mui-icons';

const Demo = r2v(
  function SimpleBottomNavigation() {
    const [value, setValue] = React.useState(0);

    return (
      <Box sx={{ width: 500 }}>
        <BottomNavigation
          showLabels
          value={value}
          onChange={(event, newValue) => {
            setValue(newValue);
          }}
        >
          <BottomNavigationAction label="Recents" icon={<RestoreIcon />} />
          <BottomNavigationAction label="Favorites" icon={<FavoriteIcon />} />
          <BottomNavigationAction label="Nearby" icon={<LocationOnIcon />} />
        </BottomNavigation>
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
  title: 'Components/Navigation/Bottom Navigation',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'The Bottom Navigation bar allows movement between primary destinations in an app.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const SimpleBottomNavigation: Story = {
  name: 'Simple Bottom Navigation',
  parameters: { layout: 'fullscreen', muiDemo: { bg: true } },
  render: () => ({ setup: () => () => <Demo /> }),
};
