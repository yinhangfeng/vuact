// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import {
  ListItemIcon,
  ListItemText,
  MenuItem,
  MenuList,
  Paper,
} from '../../../src';
import {
  RadioButtonCheckedIcon as RadioButtonChecked,
  RadioButtonUncheckedIcon as RadioButtonUnchecked,
} from '../../support/mui-icons';

const options = ['Name', 'Date modified', 'Size'];

const Demo = r2v(
  function RadioMenu() {
    const [selected, setSelected] = React.useState('Name');

    return (
      <Paper sx={{ width: 320, maxWidth: '100%' }}>
        <MenuList>
          {options.map((option) => (
            <MenuItem
              key={option}
              role="menuitemradio"
              selected={selected === option}
              onClick={() => setSelected(option)}
            >
              <ListItemIcon>
                {selected === option ? (
                  <RadioButtonChecked fontSize="small" />
                ) : (
                  <RadioButtonUnchecked fontSize="small" />
                )}
              </ListItemIcon>
              <ListItemText>{option}</ListItemText>
            </MenuItem>
          ))}
        </MenuList>
      </Paper>
    );
  } as any,
  {
    slotsTransformConfig: {
      default: { transformVNode: true, unwrapSingle: true },
    },
  }
);

const meta = {
  title: 'Components/Navigation/Menu',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: 'Menus display a list of choices on temporary surfaces.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const RadioMenu: Story = {
  name: 'Radio Menu',
  parameters: { layout: 'fullscreen', muiDemo: { bg: true } },
  render: () => ({ setup: () => () => <Demo /> }),
};
