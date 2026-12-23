// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import {
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
} from '../../../src';
import {
  CheckBoxIcon,
  CheckBoxOutlineBlankIcon,
  CommentIcon,
} from '../../support/mui-icons';

const Demo = r2v(
  function CheckboxList() {
    const [checked, setChecked] = React.useState([0]);

    const handleToggle = (value: number) => () => {
      const currentIndex = checked.indexOf(value);
      const newChecked = [...checked];

      if (currentIndex === -1) {
        newChecked.push(value);
      } else {
        newChecked.splice(currentIndex, 1);
      }

      setChecked(newChecked);
    };

    return (
      <List sx={{ width: '100%', maxWidth: 360, bgcolor: 'background.paper' }}>
        {[0, 1, 2, 3].map((value) => {
          const labelId = `checkbox-list-label-${value}`;
          const labelValue = `Line item ${value + 1}`;
          const isChecked = checked.includes(value);
          const SelectionIcon = isChecked
            ? CheckBoxIcon
            : CheckBoxOutlineBlankIcon;

          return (
            <ListItem
              key={value}
              secondaryAction={
                <IconButton
                  edge="end"
                  aria-label={`see comments for ${labelValue}`}
                >
                  <CommentIcon />
                </IconButton>
              }
              disablePadding
            >
              <ListItemButton
                role="checkbox"
                aria-checked={isChecked}
                aria-labelledby={labelId}
                onClick={handleToggle(value)}
                dense
              >
                <ListItemIcon>
                  <SelectionIcon
                    sx={{
                      color: isChecked ? 'primary.main' : 'text.secondary',
                      padding: '9px',
                      marginLeft: '-12px',
                      boxSizing: 'content-box',
                    }}
                  />
                </ListItemIcon>
                <ListItemText id={labelId} primary={labelValue} />
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>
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

export const CheckboxList: Story = {
  name: 'Checkbox List',
  parameters: { layout: 'fullscreen', muiDemo: { bg: true } },
  render: () => ({ setup: () => () => <Demo /> }),
};
