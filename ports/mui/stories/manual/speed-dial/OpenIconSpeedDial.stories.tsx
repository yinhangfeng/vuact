// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Box, SpeedDial, SpeedDialAction, SpeedDialIcon } from '../../../src';
import {
  EditIcon,
  FileCopyOutlinedIcon as FileCopyIcon,
  PrintIcon,
  SaveIcon,
  ShareIcon,
} from '../../support/mui-icons';

const actions = [
  { icon: <FileCopyIcon />, name: 'Copy' },
  { icon: <SaveIcon />, name: 'Save' },
  { icon: <PrintIcon />, name: 'Print' },
  { icon: <ShareIcon />, name: 'Share' },
];

const Demo = r2v(
  function OpenIconSpeedDial() {
    return (
      <Box sx={{ height: 320, transform: 'translateZ(0px)', flexGrow: 1 }}>
        <SpeedDial
          ariaLabel="SpeedDial openIcon example"
          sx={{ position: 'absolute', bottom: 16, right: 16 }}
          icon={<SpeedDialIcon openIcon={<EditIcon />} />}
        >
          {actions.map((action) => (
            <SpeedDialAction
              key={action.name}
              icon={action.icon}
              slotProps={{
                tooltip: {
                  title: action.name,
                },
              }}
            />
          ))}
        </SpeedDial>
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
  title: 'Components/Navigation/Speed Dial',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'When pressed, a floating action button can display three to six related actions in the form of a Speed Dial.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const OpenIconSpeedDial: Story = {
  name: 'Open Icon Speed Dial',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
