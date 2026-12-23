// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Box, ListItem, ListItemButton, ListItemText } from '../../../src';

import type { RowComponentProps } from 'react-window';
import { List as __r2v_List } from 'react-window';
const List = r2v(__r2v_List, {
  slotsTransformConfig: {
    default: { transformVNode: true, unwrapSingle: true },
  },
}) as any;

function renderRow(props: RowComponentProps) {
  const { index, style, ariaAttributes } = props;

  return (
    <ListItem style={style} component="div" disablePadding {...ariaAttributes}>
      <ListItemButton>
        <ListItemText primary={`Item ${index + 1}`} />
      </ListItemButton>
    </ListItem>
  );
}

const Demo = r2v(
  function VirtualizedList() {
    return (
      <Box
        sx={{
          width: '100%',
          height: 400,
          maxWidth: 360,
          bgcolor: 'background.paper',
        }}
      >
        <List
          rowHeight={46}
          rowCount={200}
          style={{ height: 400 }}
          rowProps={{}}
          overscanCount={5}
          rowComponent={renderRow}
        />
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

export const VirtualizedList: Story = {
  name: 'Virtualized List',
  parameters: { layout: 'fullscreen', muiDemo: { bg: true } },
  render: () => ({ setup: () => () => <Demo /> }),
};
