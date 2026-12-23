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
import { CheckIcon as Check } from '../../support/mui-icons';

const options = ['Show toolbar', 'Show sidebar', 'Show status bar'];

const Demo = r2v(
  function CheckboxMenu() {
    const [checked, setChecked] = React.useState<Record<string, boolean>>({
      'Show toolbar': true,
    });

    const handleToggle = (option: string) => () => {
      setChecked((prev) => ({ ...prev, [option]: !prev[option] }));
    };

    return (
      <Paper sx={{ width: 320, maxWidth: '100%' }}>
        <MenuList>
          {options.map((option) => (
            <MenuItem
              key={option}
              role="menuitemcheckbox"
              selected={Boolean(checked[option])}
              onClick={handleToggle(option)}
            >
              <ListItemIcon>
                {checked[option] ? <Check fontSize="small" /> : null}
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

export const CheckboxMenu: Story = {
  name: 'Checkbox Menu',
  parameters: { layout: 'fullscreen', muiDemo: { bg: true } },
  render: () => ({ setup: () => () => <Demo /> }),
};
